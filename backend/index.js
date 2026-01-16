const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

let cursors = {}; // track live cursors

io.on("connection", (socket) => {
  console.log("New user connected:", socket.id);

  socket.on("join-room", (roomId, userName) => {
    socket.join(roomId);
    console.log(`${userName} joined room: ${roomId}`);
    socket.to(roomId).emit("user-joined", userName);

    // ================= DRAWING =================
    socket.on("draw", (data) => {
      socket.to(roomId).emit("draw", data);
    });

    // ================= CLEAR BOARD =================
    socket.on("clear", () => {
      socket.to(roomId).emit("clear");
    });

    // ================= CHAT =================
    socket.on("chat-message", (msg) => {
      socket.to(roomId).emit("chat-message", msg);
    });

    // ================= LIVE CURSORS =================
    socket.on("cursor-move", (data) => {
      socket.to(roomId).emit("cursor-move", {
        ...data,
        id: socket.id,
      });
    });

    // =================================================
    // 🔴🔴🔴 SCREEN SHARE SIGNALING (ADD THIS PART)
    // =================================================

    socket.on("start-screen-share", ({ roomId, offer }) => {
      socket.to(roomId).emit("screen-share-offer", {
        offer,
        from: userName,
      });
    });

    socket.on("screen-share-answer", ({ roomId, answer }) => {
      socket.to(roomId).emit("screen-share-answer", {
        answer,
      });
    });

    socket.on("screen-share-candidate", ({ roomId, candidate }) => {
      socket.to(roomId).emit("screen-share-candidate", {
        candidate,
      });
    });

    socket.on("stop-screen-share", (roomId) => {
      socket.to(roomId).emit("stop-screen-share");
    });

    // ================= DISCONNECT =================
    socket.on("disconnect", () => {
      socket.to(roomId).emit("cursor-disconnect", socket.id);
      console.log("User disconnected:", socket.id);
    });
  });
});

server.listen(5000, () =>
  console.log("Backend running on port 5000")
);
