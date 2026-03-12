const express = require("express")
const http = require("http")
const { Server } = require("socket.io")
const bcrypt = require("bcrypt")
const session = require("express-session")
const multer = require("multer")
const Database = require("better-sqlite3")

const app = express()
const server = http.createServer(app)
const io = new Server(server)

// --- دیتابیس ---
const db = new Database("messenger.db")

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  )
`)

db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    from_user TEXT NOT NULL,
    to_user TEXT NOT NULL,
    message TEXT,
    file TEXT,
    file_original TEXT,
    time DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`)

// --- میدلورها ---
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(session({
  secret: "bitgram_secret_2024",
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 }
}))
app.use(express.static("public"))
app.use("/uploads", express.static("uploads"))

const upload = multer({ dest: "uploads/" })

// --- آنلاین‌ها: socketId → username ---
const online = {}

// --- توابع دیتابیس ---

function registerUser(username, hashedPassword) {
  try {
    db.prepare("INSERT INTO users (username, password) VALUES (?, ?)").run(username, hashedPassword)
    return true
  } catch (e) {
    return false
  }
}

function findUser(username) {
  return db.prepare("SELECT * FROM users WHERE username = ?").get(username)
}

function saveMessage(from, to, message, file = null, fileOriginal = null) {
  db.prepare(`
    INSERT INTO messages (from_user, to_user, message, file, file_original)
    VALUES (?, ?, ?, ?, ?)
  `).run(from, to, message, file, fileOriginal)
}

function getHistory(user1, user2, limit = 50) {
  return db.prepare(`
    SELECT * FROM messages
    WHERE (from_user = ? AND to_user = ?)
       OR (from_user = ? AND to_user = ?)
    ORDER BY time ASC
    LIMIT ?
  `).all(user1, user2, user2, user1, limit)
}

function getRecentChats(username) {
  return db.prepare(`
    SELECT 
      CASE WHEN from_user = ? THEN to_user ELSE from_user END AS chat_with,
      message,
      file,
      time
    FROM messages
    WHERE from_user = ? OR to_user = ?
    GROUP BY chat_with
    ORDER BY time DESC
  `).all(username, username, username)
}

// ─── Auth Middleware ───
function requireAuth(req, res, next) {
  if (req.session && req.session.user) return next()
  res.status(401).json({ ok: false, message: "Not authenticated" })
}

// --- روت‌های HTTP ---

app.get("/me", (req, res) => {
  if (req.session && req.session.user) {
    return res.json({ ok: true, username: req.session.user })
  }
  res.json({ ok: false })
})

app.post("/register", async (req, res) => {
  const { username, password } = req.body
  if (!username || !password)
    return res.json({ ok: false, message: "اطلاعات ناقص است" })

  const hashedPassword = await bcrypt.hash(password, 10)
  const success = registerUser(username, hashedPassword)

  if (!success)
    return res.json({ ok: false, message: "این نام کاربری قبلاً ثبت شده" })

  req.session.user = username
  res.json({ ok: true })
})

app.post("/login", async (req, res) => {
  const { username, password } = req.body
  if (!username || !password)
    return res.json({ ok: false, message: "اطلاعات ناقص است" })

  const user = findUser(username)
  if (!user)
    return res.json({ ok: false, message: "کاربر یافت نشد" })

  const valid = await bcrypt.compare(password, user.password)
  if (!valid)
    return res.json({ ok: false, message: "رمز اشتباه است" })

  req.session.user = username
  res.json({ ok: true })
})

app.post("/logout", (req, res) => {
  req.session.destroy()
  res.json({ ok: true })
})

app.post("/upload", requireAuth, upload.single("file"), (req, res) => {
  if (!req.file) return res.json({ ok: false, message: "فایل دریافت نشد" })
  res.json({
    ok: true,
    file: req.file.filename,
    original: req.file.originalname
  })
})

// --- Socket.IO ---

io.on("connection", (socket) => {
  console.log("🔌 New connection:", socket.id)

  // ─── لاگین از طریق socket ───
  socket.on("login", (username) => {
    if (!username) return
    online[socket.id] = username

    console.log(`✅ ${username} logged in (${socket.id})`)

    // ارسال لیست آنلاین به همه
    io.emit("online", getOnlineUsers())

    // ارسال چت‌های اخیر به این کاربر
    const recentChats = getRecentChats(username)
    socket.emit("recentChats", recentChats)
  })

  // ─── پیام خصوصی ───
  socket.on("private", (data) => {
    const sender = online[socket.id]
    if (!sender) return

    const { to, message, file, fileOriginal } = data

    // ذخیره در دیتابیس
    saveMessage(sender, to, message || null, file || null, fileOriginal || null)

    const payload = {
      from: sender,
      to: to,
      message: message || null,
      file: file || null,
      fileOriginal: fileOriginal || null,
      time: new Date().toISOString()
    }

    // ارسال به گیرنده (اگر آنلاین باشه)
    const toSocketId = Object.keys(online).find(id => online[id] === to)
    if (toSocketId) {
      io.to(toSocketId).emit("private", payload)
      console.log(`📨 ${sender} → ${to}`)
    }

    // ارسال به فرستنده (تایید)
    socket.emit("private", payload)
  })

  // ─── درخواست تاریخچه ───
  socket.on("getHistory", (data) => {
    const { user1, user2, limit } = data
    if (!user1 || !user2) return

    const history = getHistory(user1, user2, limit || 50)
    console.log(`📚 History ${user1} ↔ ${user2}: ${history.length} messages`)

    socket.emit("history", {
      with: user2,
      messages: history
    })
  })

  // ─── قطع اتصال ───
  socket.on("disconnect", () => {
    const username = online[socket.id]
    if (username) {
      console.log(`❌ ${username} disconnected`)
      delete online[socket.id]
      io.emit("online", getOnlineUsers())
    }
  })
})

// ─── تبدیل آنلاین‌ها به فرمت خوانا ───
function getOnlineUsers() {
  // برگشت object از socketId → username (مثل قبل)
  return { ...online }
}

// --- اجرا ---
server.listen(3000, () => {
  console.log("🚀 Bitgram running on http://localhost:3000")
})

