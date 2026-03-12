const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const session = require("express-session");
const SQLiteStore = require("better-sqlite3");
const path = require("path");
const bcrypt = require("bcrypt");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const db = new SQLiteStore("chat.db");

// --------------------
// Config
// --------------------
const PORT = 3000;
const LOG_LEVEL = "minimal"; // "minimal" | "error" | "none"

// --------------------
// Logger
// --------------------
function log(...args) {
  if (LOG_LEVEL === "minimal") console.log(...args);
}
function logError(...args) {
  if (LOG_LEVEL === "minimal" || LOG_LEVEL === "error") console.error(...args);
}

// --------------------
// DB Init
// --------------------
db.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id TEXT,
    from_user TEXT,
    to_user TEXT,
    message TEXT,
    file TEXT,
    file_original TEXT,
    time TEXT,
    delivered INTEGER DEFAULT 0,
    read INTEGER DEFAULT 0
  )
`).run();

// migration سبک برای پروژه‌های قبلی
const columns = db.prepare(`PRAGMA table_info(messages)`).all().map(c => c.name);
if (!columns.includes("client_id")) {
  db.prepare(`ALTER TABLE messages ADD COLUMN client_id TEXT`).run();
}
if (!columns.includes("delivered")) {
  db.prepare(`ALTER TABLE messages ADD COLUMN delivered INTEGER DEFAULT 0`).run();
}
if (!columns.includes("read")) {
  db.prepare(`ALTER TABLE messages ADD COLUMN read INTEGER DEFAULT 0`).run();
}

// --------------------
// Middleware
// --------------------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

app.use(session({
  secret: "secret-key",
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: "Unauthorized" });
  next();
}

// --------------------
// Auth Routes
// --------------------
app.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password required" });
    }

    const hash = await bcrypt.hash(password, 10);
    db.prepare("INSERT INTO users (username, password) VALUES (?, ?)").run(username, hash);
    res.json({ ok: true });
  } catch (err) {
    logError("register error:", err.message);
    res.status(400).json({ error: "Registration failed" });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username);

    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ error: "Invalid credentials" });

    req.session.user = username;
    res.json({ ok: true, username });
  } catch (err) {
    logError("login error:", err.message);
    res.status(500).json({ error: "Login failed" });
  }
});

app.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

app.get("/me", (req, res) => {
  res.json({ user: req.session.user || null });
});

// --------------------
// DB Helpers
// --------------------
function saveMessage({ clientId, from, to, message, file = null, fileOriginal = null, time }) {
  const stmt = db.prepare(`
    INSERT INTO messages (client_id, from_user, to_user, message, file, file_original, time, delivered, read)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0)
  `);

  const info = stmt.run(clientId, from, to, message || "", file, fileOriginal, time);
  return info.lastInsertRowid;
}

function getHistory(user1, user2, limit = 100) {
  return db.prepare(`
    SELECT id, client_id, from_user, to_user, message, file, file_original, time, delivered, read
    FROM messages
    WHERE (from_user = ? AND to_user = ?)
       OR (from_user = ? AND to_user = ?)
    ORDER BY id ASC
    LIMIT ?
  `).all(user1, user2, user2, user1, limit);
}

function getRecentChats(username) {
  return db.prepare(`
    SELECT m.*
    FROM messages m
    JOIN (
      SELECT
        CASE
          WHEN from_user = ? THEN to_user
          ELSE from_user
        END AS chat_user,
        MAX(id) AS max_id
      FROM messages
      WHERE from_user = ? OR to_user = ?
      GROUP BY chat_user
    ) x ON m.id = x.max_id
    ORDER BY m.id DESC
  `).all(username, username, username).map(row => ({
    username: row.from_user === username ? row.to_user : row.from_user,
    lastMessage: row.message || (row.file_original ? "[file]" : ""),
    time: row.time,
    delivered: row.delivered,
    read: row.read
  }));
}

function searchUsers(keyword, me) {
  return db.prepare(`
    SELECT username
    FROM users
    WHERE username LIKE ?
      AND username != ?
    ORDER BY username ASC
    LIMIT 20
  `).all(`%${keyword}%`, me);
}

// --------------------
// Socket User Tracking
// --------------------
const socketToUser = new Map();    // socket.id -> username
const userToSockets = new Map();   // username -> Set(socket.id)

function addUserSocket(username, socketId) {
  if (!userToSockets.has(username)) {
    userToSockets.set(username, new Set());
  }
  userToSockets.get(username).add(socketId);
  socketToUser.set(socketId, username);
}

function removeUserSocket(socketId) {
  const username = socketToUser.get(socketId);
  if (!username) return;

  socketToUser.delete(socketId);

  const set = userToSockets.get(username);
  if (!set) return;
  set.delete(socketId);

  if (set.size === 0) {
    userToSockets.delete(username);
  }
}

function emitToUser(username, event, payload) {
  const sockets = userToSockets.get(username);
  if (!sockets) return false;

  for (const socketId of sockets) {
    io.to(socketId).emit(event, payload);
  }
  return true;
}

function isUserOnline(username) {
  return userToSockets.has(username);
}

function getOnlineUsernames() {
  return Array.from(userToSockets.keys());
}

// --------------------
// Search API
// --------------------
app.get("/users/search", requireAuth, (req, res) => {
  const q = (req.query.q || "").trim();
  if (!q) return res.json([]);
  const users = searchUsers(q, req.session.user);
  res.json(users);
});

// --------------------
// Socket Events
// --------------------
io.on("connection", (socket) => {
  socket.on("login", (username) => {
    if (!username) return;

    addUserSocket(username, socket.id);

    socket.emit("recentChats", getRecentChats(username));
    io.emit("onlineUsers", getOnlineUsernames());

    log("socket login:", username, socket.id);
  });

  socket.on("getHistory", ({ user1, user2 }) => {
    try {
      const history = getHistory(user1, user2, 100);
      socket.emit("history", history);

      // هر پیامی که از user2 برای user1 آمده و هنوز read نشده، seen شود
      const unread = db.prepare(`
        SELECT id, client_id
        FROM messages
        WHERE from_user = ? AND to_user = ? AND read = 0
      `).all(user2, user1);

      if (unread.length) {
        db.prepare(`
          UPDATE messages
          SET read = 1, delivered = 1
          WHERE from_user = ? AND to_user = ? AND read = 0
        `).run(user2, user1);

        for (const row of unread) {
          emitToUser(user2, "message:read", {
            messageId: row.id,
            clientId: row.client_id,
            by: user1
          });
        }
      }
    } catch (err) {
      logError("getHistory error:", err.message);
    }
  });

  socket.on("private", (data) => {
    try {
      const from = socketToUser.get(socket.id);
      if (!from) return;

      const to = data.to;
      const message = (data.message || "").trim();
      const clientId = data.clientId || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const time = new Date().toISOString();

      // چون گفتی فایل‌ها روی سرور ذخیره نشوند، فعلاً فایل را قبول نمی‌کنیم
      const file = null;
      const fileOriginal = null;

      if (!to) return;
      if (!message && !file) return;

      const dbMessageId = saveMessage({
        clientId,
        from,
        to,
        message,
        file,
        fileOriginal,
        time
      });

      const payload = {
        id: dbMessageId,
        clientId,
        from,
        to,
        message,
        file,
        fileOriginal,
        time,
        delivered: 0,
        read: 0
      };

      // ack به فرستنده
      socket.emit("message:ack", {
        clientId,
        messageId: dbMessageId,
        time,
        status: "sent"
      });

      const delivered = emitToUser(to, "private", payload);

      if (delivered) {
        db.prepare(`
          UPDATE messages
          SET delivered = 1
          WHERE id = ?
        `).run(dbMessageId);

        emitToUser(from, "message:delivered", {
          messageId: dbMessageId,
          clientId,
          to
        });
      }

      emitToUser(from, "recentChats", getRecentChats(from));
      emitToUser(to, "recentChats", getRecentChats(to));
    } catch (err) {
      logError("private message error:", err.message);
    }
  });

  socket.on("messages:read", ({ chatUser }) => {
    try {
      const me = socketToUser.get(socket.id);
      if (!me || !chatUser) return;

      const unread = db.prepare(`
        SELECT id, client_id
        FROM messages
        WHERE from_user = ? AND to_user = ? AND read = 0
      `).all(chatUser, me);

      if (!unread.length) return;

      db.prepare(`
        UPDATE messages
        SET read = 1, delivered = 1
        WHERE from_user = ? AND to_user = ? AND read = 0
      `).run(chatUser, me);

      for (const row of unread) {
        emitToUser(chatUser, "message:read", {
          messageId: row.id,
          clientId: row.client_id,
          by: me
        });
      }

      emitToUser(me, "recentChats", getRecentChats(me));
      emitToUser(chatUser, "recentChats", getRecentChats(chatUser));
    } catch (err) {
      logError("messages:read error:", err.message);
    }
  });

  socket.on("disconnect", () => {
    const username = socketToUser.get(socket.id);
    removeUserSocket(socket.id);
    io.emit("onlineUsers", getOnlineUsernames());

    if (username) {
      log("socket disconnect:", username, socket.id);
    }
  });
});

server.listen(PORT, () => {
  log(`server started on http://localhost:${PORT}`);
});
;