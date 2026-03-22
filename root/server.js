// import 'dotenv/config';
// import express from 'express';
// import http from 'http';
// import session from 'express-session';
// import cors from 'cors';

// // ایمپورت مسیرها و سرویس‌ها
// import authRoutes from './routes/auth.routes.js';
// import userRoutes from './routes/user.routes.js';
// import { initSocketService } from './services/socket.service.js';
// import { initDb } from './config/database.js'; 


// const app = express();
// const server = http.createServer(app);

// const PORT = process.env.PORT || 3000;



// // راه‌اندازی دیتابیس
// initDb(); 

// // لیست دامنه‌های مجاز را تعریف می‌کنیم
// const allowedOrigins = [
//   'http://localhost:5173', 
//   'http://kuroshin.info', 
//   'https://kuroshin.info'
// ];

// const corsOptions = {
//   origin: allowedOrigins,
//   methods: ["GET", "POST", "PUT", "DELETE"],
//   credentials: true, // بسیار مهم برای تبادل کوکی و Session با React
// };


// // میان‌افزارهای سراسری
// app.use(cors(corsOptions));
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // تنظیمات Session
// app.use(session({
//   secret: process.env.SESSION_SECRET,
//   resave: false,
//   saveUninitialized: false,
//   cookie: { 
//     secure: process.env.NODE_ENV === 'production', 
//     httpOnly: true,
//     maxAge: 1000 * 60 * 60 * 24 * 7 // یک هفته
//   }
// }));

// // اتصال مسیرها (Routes) به اپلیکیشن
// app.use('/api/auth', authRoutes);
// app.use('/api/users', userRoutes);

// // راه‌اندازی Socket.io
// initSocketService(server, corsOptions);

// // اجرای سرور
// server.listen(PORT, () => {
//   console.log(`🚀 Server is running in production mode on http://localhost:${PORT}`);
// });

import 'dotenv/config';
import express from 'express';
import http from 'http';
import session from 'express-session';
import cors from 'cors';
import fs from 'fs';       // <--- اضافه شد
import path from 'path';   // <--- اضافه شد

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import mediaRoutes from './routes/media.routes.js';
import { initSocketService } from './services/socket.service.js';
import { initDb } from './config/database.js'; 
import crypto from 'crypto';

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

initDb();



const allowedOrigins = [
  'http://localhost:5173', 
  'http://kuroshin.info', 
  'https://kuroshin.info'
];

const corsOptions = {
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
};

app.use(cors(corsOptions));

// <--- تغییر یافت: افزایش محدودیت حجم برای فایل‌های Base64 --->
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// <--- اضافه شد: استاتیک کردن پوشه برای نمایش عکس‌ها و مدیا --->
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: process.env.NODE_ENV === 'production', 
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
}));
// مسیرهای اصلی
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/media', mediaRoutes);
initSocketService(server, corsOptions);

server.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});

