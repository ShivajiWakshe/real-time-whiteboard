import { useRef, useState } from "react";
import socket from "../socket";

const ScreenShare = ({ roomId, userName }) => {
  const videoRef = useRef(null);
  const peerRef = useRef(null);
  const streamRef = useRef(null);
  const [sharing, setSharing] = useState(false);

  const startShare = async () => {
    streamRef.current = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: false,
    });

    videoRef.current.srcObject = streamRef.current;

    peerRef.current = new RTCPeerConnection();

    streamRef.current.getTracks().forEach(track =>
      peerRef.current.addTrack(track, streamRef.current)
    );

    peerRef.current.onicecandidate = (e) => {
      if (e.candidate) {
        socket.emit("screen-share-candidate", {
          roomId,
          candidate: e.candidate,
        });
      }
    };

    const offer = await peerRef.current.createOffer();
    await peerRef.current.setLocalDescription(offer);

    socket.emit("start-screen-share", { roomId, offer });
    setSharing(true);
  };

  socket.on("screen-share-offer", async ({ offer }) => {
    peerRef.current = new RTCPeerConnection();

    peerRef.current.ontrack = (e) => {
      videoRef.current.srcObject = e.streams[0];
    };

    peerRef.current.onicecandidate = (e) => {
      if (e.candidate) {
        socket.emit("screen-share-candidate", {
          roomId,
          candidate: e.candidate,
        });
      }
    };

    await peerRef.current.setRemoteDescription(offer);
    const answer = await peerRef.current.createAnswer();
    await peerRef.current.setLocalDescription(answer);

    socket.emit("screen-share-answer", { roomId, answer });
  });

  socket.on("screen-share-answer", async ({ answer }) => {
    await peerRef.current.setRemoteDescription(answer);
  });

  socket.on("screen-share-candidate", async ({ candidate }) => {
    if (peerRef.current) {
      await peerRef.current.addIceCandidate(candidate);
    }
  });

  socket.on("stop-screen-share", () => {
    videoRef.current.srcObject = null;
    setSharing(false);
  });

  const stopShare = () => {
    streamRef.current.getTracks().forEach(track => track.stop());
    socket.emit("stop-screen-share", roomId);
    setSharing(false);
  };

  return (
    <div style={{ marginTop: "10px" }}>
      <button onClick={sharing ? stopShare : startShare}>
        {sharing ? "Stop Share" : "Share Screen"}
      </button>

      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{ width: "100%", marginTop: "10px", borderRadius: "10px" }}
      />
    </div>
  );
};

export default ScreenShare;
