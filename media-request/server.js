const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let queue = [];
let playing = false;

const MAX_DURATION_USER = 30 * 1000; // 30s
const MAX_DURATION_VIP = 60 * 1000;  // 1min

io.on("connection", socket => {

  socket.on("addVideo", data => {
    // data: { username, videoId, role }

    // Déterminer la durée max selon rôle
    let maxTime = (data.role === "vip" || data.role === "mod") ? MAX_DURATION_VIP : MAX_DURATION_USER;
    data.maxTime = maxTime;

    queue.push(data);

    if (!playing) {
      playing = true;
      io.emit("play", queue[0]);
    }
  });

  socket.on("ended", () => {
    queue.shift();
    if (queue.length > 0) {
      io.emit("play", queue[0]);
    } else {
      playing = false;
      io.emit("clear");
    }
  });

});

// Render utilise process.env.PORT
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
