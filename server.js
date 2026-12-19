const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 1e5 });
const waiting = [];
const partnerOf = new Map();
const reports = new Map();

app.use(express.static("public"));
app.get("/health", (_req, res) => res.json({ ok: true }));

function removeFromQueue(id) {
  const i = waiting.indexOf(id);
  if (i !== -1) waiting.splice(i, 1);
}
function leaveChat(socket, notify = true) {
  removeFromQueue(socket.id);
  const partnerId = partnerOf.get(socket.id);
  partnerOf.delete(socket.id);
  if (partnerId) {
    partnerOf.delete(partnerId);
    const partner = io.sockets.sockets.get(partnerId);
    if (partner && notify) partner.emit("partner-left");
  }
}
function pair(socket) {
  removeFromQueue(socket.id);
  while (waiting.length) {
    const otherId = waiting.shift();
    const other = io.sockets.sockets.get(otherId);
    if (other && other.connected && otherId !== socket.id && !partnerOf.has(otherId)) {
      partnerOf.set(socket.id, otherId);
      partnerOf.set(otherId, socket.id);
      socket.emit("matched");
      other.emit("matched");
      return;
    }
  }
  waiting.push(socket.id);
  socket.emit("searching");
}
io.on("connection", socket => {
  socket.on("find-partner", () => {
    leaveChat(socket);
    pair(socket);
  });
  socket.on("message", raw => {
    const partnerId = partnerOf.get(socket.id);
    if (!partnerId || typeof raw !== "string") return;
    const message = raw.trim().slice(0, 1000);
    if (!message) return;
    const partner = io.sockets.sockets.get(partnerId);
    if (partner) partner.emit("message", { text: message, from: "stranger", at: Date.now() });
  });
  socket.on("next", () => {
    leaveChat(socket);
    pair(socket);
  });
  socket.on("report", () => {
    const partnerId = partnerOf.get(socket.id);
    if (partnerId) reports.set(partnerId, (reports.get(partnerId) || 0) + 1);
    leaveChat(socket);
    socket.emit("reported");
    pair(socket);
  });
  socket.on("disconnect", () => leaveChat(socket));
});
const port = process.env.PORT || 3000;
server.listen(port, () => console.log(`StrangerTalk running on port ${port}`));