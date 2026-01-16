🖊️ Real-Time Whiteboard Collaboration Tool

A real-time collaborative whiteboard application that allows multiple users to join the same room and draw together live.
Built using React, Socket.IO, and Node.js, this project enables seamless real-time drawing, erasing, and board control across multiple users.

🚀 Features

🔐 Join whiteboard using Username + Room ID

🎨 Real-time drawing with multiple users

🧽 Eraser tool

🖌️ Brush / Pen tool

🗑️ Clear whiteboard for all users

⚡ Live synchronization using WebSockets

💻 Clean & responsive UI

🌐 Works across multiple devices and browsers

🛠️ Tech Stack
Frontend

React (Vite)

JavaScript

HTML5 Canvas

CSS

Socket.IO Client

React Router DOM

Backend

Node.js

Express.js

Socket.IO

CORS

📁 Project Structure
real-time-whiteboard/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── server.js
│   ├── package.json
│   └── node_modules/
│
├── .gitignore
└── README.md

⚙️ Installation & Setup
1️⃣ Clone the Repository
git clone https://github.com/ShivajiWakshe/real-time-whiteboard.git
cd real-time-whiteboard

2️⃣ Backend Setup
cd backend
npm install
npm start


Server will run on:

http://localhost:5000

3️⃣ Frontend Setup
cd frontend
npm install
npm run dev


Frontend will run on:

http://localhost:5173

🧪 How It Works

User enters Username and Room ID

Users with the same Room ID join the same whiteboard

Drawing actions are emitted via Socket.IO

All connected clients receive updates in real time

Canvas stays synchronized for every user

📸 Demo

🎥 A demo video is available locally (Real Whitebord.mp4).
https://youtu.be/XCbm5p9cgik

🎯 Use Cases

Online teaching & tutoring

Team brainstorming

Virtual classrooms

Collaborative design sessions

Interview whiteboard rounds

🔮 Future Enhancements

🔊 Voice / Video chat

📤 Export board as image or PDF

🎨 Color picker & brush size control

🔐 Authentication

📱 Mobile optimization

👨‍💻 Author

Shivaji Wakshe
B.Tech (CSE) 2024 Graduate

📧 Email: shivajiwakshe2001@gmail.com

🔗 LinkedIn: https://linkedin.com/in/shivajiwakshe

💻 GitHub: https://github.com/shivajiwakshe

⭐ If you like this project

Don’t forget to star ⭐ the repository and share it!
