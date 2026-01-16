import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./JoinRoom.css";

const JoinRoom = () => {
  const [name, setName] = useState("");
  const [roomId, setRoomId] = useState("");
  const navigate = useNavigate();

  const handleJoin = () => {
    if (!name || !roomId) return alert("Enter Name & Room ID");
    navigate(`/whiteboard/${roomId}`, {
      state: { userName: name },
    });
  };

  return (
    <div className="join-container">
      <div className="join-card">
        <h1 className="title">Join Whiteboard</h1>

        <input
          type="text"
          placeholder="Your Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="text"
          placeholder="Room ID"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
        />

        <button onClick={handleJoin}>Join</button>
      </div>
    </div>
  );
};

export default JoinRoom;
