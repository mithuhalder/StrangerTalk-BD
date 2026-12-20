const socket = io();
const intro = document.getElementById("intro");
const card = document.getElementById("chatCard");
const startBtn = document.getElementById("startBtn");
const nextBtn = document.getElementById("nextBtn");
const reportBtn = document.getElementById("reportBtn");
const statusText = document.getElementById("status");
const peerName = document.getElementById("peerName");
const avatar = document.getElementById("avatar");
const body = document.getElementById("chatBody");
const input = document.getElementById("messageInput");
const form = document.getElementById("chatForm");
const sendBtn = document.getElementById("sendBtn");
let ready = false;

function system(text) {
  const el = document.createElement("div");
  el.className = "system-message";
  el.textContent = text;
  body.appendChild(el);
  body.scrollTop = body.scrollHeight;
}
function setReady(value) {
  ready = value;
  input.disabled = !value;
  sendBtn.disabled = !value;
  if (value) input.focus();
}
function find() {
  body.innerHTML = "";
  setReady(false);
  peerName.textContent = "Stranger";
  avatar.textContent = "?";
  statusText.textContent = "Finding someone…";
  system("Looking for someone to chat with…");
  socket.emit("find-partner");
}
startBtn.addEventListener("click", () => {
  intro.classList.add("hidden");
  card.classList.remove("hidden");
  find();
});
nextBtn.addEventListener("click", () => {
  body.innerHTML = "";
  setReady(false);
  statusText.textContent = "Finding someone…";
  system("Finding your next conversation…");
  socket.emit("next");
});
reportBtn.addEventListener("click", () => {
  if (confirm("Report this stranger and leave the chat?")) socket.emit("report");
});
socket.on("searching", () => { statusText.textContent = "Waiting for a match…"; });
socket.on("matched", () => {
  body.innerHTML = "";
  avatar.textContent = "✳";
  statusText.textContent = "Connected · anonymous";
  setReady(true);
  system("You’re connected. Say hello 👋");
});
socket.on("message", data => addBubble(data.text, false, data.at));
socket.on("partner-left", () => {
  setReady(false);
  statusText.textContent = "Stranger left";
  system("The stranger has left. Tap “Next person” to meet someone else.");
});
socket.on("reported", () => system("Thanks. The report was submitted and you left that chat."));
function addBubble(text, mine, at = Date.now()) {
  const el = document.createElement("div");
  el.className = "bubble " + (mine ? "me" : "them");
  const content = document.createElement("div");
  content.textContent = text;
  const time = document.createElement("small");
  time.textContent = new Date(at).toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});
  el.append(content, time);
  body.appendChild(el);
  body.scrollTop = body.scrollHeight;
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const value = input.value.trim();
  if (!value || !ready) return;
  addBubble(value, true);
  socket.emit("message", value);
  input.value = "";
});
socket.on("disconnect", () => {
  setReady(false);
  statusText.textContent = "Connection lost";
  system("Connection lost. Please refresh the page.");
});
socket.on("connect", () => {
  if (card.classList.contains("hidden")) return;
  if (!ready) statusText.textContent = "Connected · tap Next person";
});
