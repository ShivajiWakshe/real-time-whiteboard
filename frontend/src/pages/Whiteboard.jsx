import { useEffect, useRef, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { io } from "socket.io-client";
import Toolbar from "../components/Toolbar";
import ScreenShare from "../components/ScreenShare";


let socket;

export default function Whiteboard() {
  const { roomId } = useParams();
  const location = useLocation();
  const userName = location.state.userName;
  const canvasRef = useRef(null);
  const [color, setColor] = useState("#000000");
  const [brushSize, setBrushSize] = useState(4);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState("brush");

  const [messages, setMessages] = useState([]);
  const [msg, setMsg] = useState("");
  const [cursors, setCursors] = useState({});
  const [typingUsers, setTypingUsers] = useState([]);

  useEffect(() => {
    socket = io("http://localhost:5000");
    socket.emit("join-room", roomId, userName);

    // Notification for new user join
    socket.on("user-joined", (name) => {
      setMessages(prev => [...prev, { userName: "System", text: `${name} joined the room.` }]);
    });

    // Drawing
    socket.on("draw", ({ x0, y0, x1, y1, color, brushSize }) => {
      const ctx = canvasRef.current.getContext("2d");
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    });

    socket.on("clear", () => {
      const ctx = canvasRef.current.getContext("2d");
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    });

    // Chat
    socket.on("chat-message", ({ userName, text }) => {
      setMessages(prev => [...prev, { userName, text }]);
    });

    // Typing indicator
    socket.on("user-typing", (typingUser) => {
      setTypingUsers(prev => [...new Set([...prev, typingUser])]);
      setTimeout(() => {
        setTypingUsers(prev => prev.filter(u => u !== typingUser));
      }, 2000);
    });

    // Cursor
    socket.on("cursor-move", (data) => {
      setCursors(prev => ({ ...prev, [data.id]: data }));
    });

    socket.on("cursor-disconnect", id => {
      setCursors(prev => {
        const temp = { ...prev };
        delete temp[id];
        return temp;
      });
    });

    return () => socket.disconnect();
  }, []);

  const startDrawing = () => setIsDrawing(true);
  const stopDrawing = () => setIsDrawing(false);

  const draw = (e) => {
    if (!isDrawing) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const ctx = canvasRef.current.getContext("2d");
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (!canvasRef.current.lastPos) canvasRef.current.lastPos = { x, y };

    ctx.strokeStyle = tool === "eraser" ? "white" : color;
    ctx.lineWidth = brushSize;
    ctx.beginPath();
    ctx.moveTo(canvasRef.current.lastPos.x, canvasRef.current.lastPos.y);
    ctx.lineTo(x, y);
    ctx.stroke();

    socket.emit("draw", {
      x0: canvasRef.current.lastPos.x,
      y0: canvasRef.current.lastPos.y,
      x1: x,
      y1: y,
      color: tool === "eraser" ? "white" : color,
      brushSize
    });

    canvasRef.current.lastPos = { x, y };
  };

  const handleClear = () => {
    const ctx = canvasRef.current.getContext("2d");
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    socket.emit("clear");
  };

  const handleSave = () => {
    const link = document.createElement("a");
    link.download = `whiteboard_${roomId}.png`;
    link.href = canvasRef.current.toDataURL();
    link.click();
  };

  const sendMessage = () => {
    if (!msg) return;
    socket.emit("chat-message", { userName, text: msg });
    setMessages(prev => [...prev, { userName, text: msg }]);
    setMsg("");
  };

  const handleTyping = () => {
    socket.emit("user-typing", userName);
  };

  const handleMouseMove = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    socket.emit("cursor-move", { x: e.clientX - rect.left, y: e.clientY - rect.top, userName });
  };

  // Screen Share
  const handleShareScreen = async () => {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    const video = document.createElement("video");
    video.srcObject = stream;
    video.play();
    document.body.appendChild(video);
    video.style.position = "absolute";
    video.style.top = "10px";
    video.style.left = "10px";
    video.style.width = "300px";
    video.style.border = "2px solid #2563eb";
  };

  return (
    <div>
      <Toolbar color={color} setColor={setColor} brushSize={brushSize} setBrushSize={setBrushSize}
        handleClear={handleClear} tool={tool} setTool={setTool} handleSave={handleSave} />
        <ScreenShare roomId={roomId} userName={userName} />


      <button onClick={handleShareScreen} style={{
        position: "absolute", top: 10, right: 10, padding: "10px",
        background: "#10b981", color: "white", borderRadius: "8px", border: "none", cursor: "pointer"
      }}>Share Screen</button>

      <canvas
        ref={canvasRef}
        width={window.innerWidth}
        height={window.innerHeight - 100}
        style={{ border: "2px solid black", display: "block" }}
        onMouseDown={startDrawing}
        onMouseUp={stopDrawing}
        onMouseOut={stopDrawing}
        onMouseMove={(e) => { draw(e); handleMouseMove(e); handleTyping(); }}
      />

      {/* Chat Box */}
      <div style={{ position: "absolute", right: 0, top: 50, width: "250px", height: "90%", background: "#f9fafb", borderLeft: "1px solid #ddd", padding: "10px", overflowY: "scroll" }}>
        <div>
          {messages.map((m, i) => (<div key={i}><strong>{m.userName}: </strong>{m.text}</div>))}
        </div>
        {typingUsers.length > 0 && <div style={{ color: "red" }}>{typingUsers.join(", ")} is writing...</div>}
        <input value={msg} onChange={e => setMsg(e.target.value)} placeholder="Type message" style={{ width: "80%" }} />
        <button onClick={sendMessage} style={{ width: "18%" }}>Send</button>
      </div>

      {/* Cursors */}
      {Object.values(cursors).map((c, i) => (
        <div key={i} style={{
          position: "absolute", left: c.x, top: c.y, width: "10px", height: "10px",
          borderRadius: "50%", background: "red", transform: "translate(-50%, -50%)"
        }} title={c.userName}></div>
      ))}
    </div>
  );
}
