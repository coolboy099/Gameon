const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true } });
const PORT = process.env.PORT || 3000;
const rooms = new Map();
const submissions = [];

app.use(express.json({ limit: "30kb" }));
app.use("/vendor", express.static(path.join(__dirname, "node_modules/three/build")));
app.use(express.static(path.join(__dirname, "public")));
app.get("/healthz", (_req, res) => res.json({ ok: true, app: "SHADOWPLAY ARCADE" }));
app.get("/api/catalog", (_req, res) => res.json([
  { id: "neon-dodge", title: "NEON DODGE", genre: "Arcade", players: "1 Player", status: "Playable", href: "/game.html" }
]));
app.post("/api/submissions", (req, res) => {
  const { title, url, description } = req.body || {};
  if (!title || !url || !/^https?:\/\//i.test(url)) {
    return res.status(400).json({ error: "Game title and a valid http(s) URL are required." });
  }
  submissions.push({ id: Date.now().toString(36), title: String(title).slice(0, 70), url, description: String(description || "").slice(0, 500), createdAt: new Date().toISOString() });
  res.status(201).json({ ok: true, message: "Submission received for review." });
});
app.get("/api/admin/submissions", (req, res) => {
  const key = process.env.ADMIN_PASSWORD;
  if (!key) return res.status(503).json({ error: "Admin access is not configured yet. Set ADMIN_PASSWORD in the service environment." });
  if (req.get("x-admin-password") !== key) return res.status(401).json({ error: "Unauthorized" });
  res.json(submissions);
});

function makeCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 5; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
  return code;
}
io.on("connection", socket => {
  socket.on("tv:create-room", ack => {
    let code;
    do { code = makeCode(); } while (rooms.has(code));
    rooms.set(code, { tv: socket.id, controller: null });
    socket.join(code);
    if (typeof ack === "function") ack({ code });
  });
  socket.on("phone:join", ({ code } = {}, ack) => {
    const room = rooms.get(String(code || "").toUpperCase());
    if (!room || !io.sockets.sockets.get(room.tv)) {
      if (typeof ack === "function") ack({ ok: false, error: "Room not found. Create a new room on the TV." });
      return;
    }
    if (room.controller && io.sockets.sockets.get(room.controller)) {
      if (typeof ack === "function") ack({ ok: false, error: "A controller is already connected." });
      return;
    }
    room.controller = socket.id;
    socket.join(String(code).toUpperCase());
    io.to(room.tv).emit("controller:connected");
    if (typeof ack === "function") ack({ ok: true });
  });
  socket.on("controller:input", payload => {
    const code = String(payload?.code || "").toUpperCase();
    const room = rooms.get(code);
    if (!room || room.controller !== socket.id) return;
    io.to(room.tv).emit("game:input", {
      button: String(payload.button || "").slice(0, 20),
      pressed: Boolean(payload.pressed),
      axisX: Math.max(-1, Math.min(1, Number(payload.axisX) || 0)),
      axisY: Math.max(-1, Math.min(1, Number(payload.axisY) || 0))
    });
  });
  socket.on("disconnect", () => {
    for (const [code, room] of rooms) {
      if (room.tv === socket.id) {
        io.to(code).emit("room:closed");
        rooms.delete(code);
      } else if (room.controller === socket.id) {
        room.controller = null;
        io.to(room.tv).emit("controller:disconnected");
      }
    }
  });
});

server.listen(PORT, "0.0.0.0", () => console.log("SHADOWPLAY ARCADE listening on " + PORT));
