import 'dotenv/config';
import express from 'express';
import http from 'http';
import session from 'express-session';
import cors from 'cors';

// ایمپورت مسیرها و سرویس‌ها
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import { initSocketService } from './services/socket.service.js';
import { initDb } from './config/database.js'; 


const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 3000;



// راه‌اندازی دیتابیس
initDb(); 

// لیست دامنه‌های مجاز را تعریف می‌کنیم
const allowedOrigins = [
  'http://localhost:5173', 
  'http://kuroshin.info', 
  'https://kuroshin.info'
];

const corsOptions = {
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true, // بسیار مهم برای تبادل کوکی و Session با React
};


// میان‌افزارهای سراسری
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// تنظیمات Session
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: process.env.NODE_ENV === 'production', 
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 * 7 // یک هفته
  }
}));

// اتصال مسیرها (Routes) به اپلیکیشن
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// راه‌اندازی Socket.io
initSocketService(server, corsOptions);

// اجرای سرور
server.listen(PORT, () => {
  console.log(`🚀 Server is running in production mode on http://localhost:${PORT}`);
});

