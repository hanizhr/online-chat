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
import { initSocketService } from './services/socket.service.js';
import { initDb } from './config/database.js'; 
import crypto from 'crypto';

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

initDb();

const ENCRYPTION_KEY = crypto.scryptSync('my_super_secret_password', 'salt', 32); 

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


// --- روت آپلود و رمزنگاری فایل ---
app.post('/api/upload', (req, res) => {
  try {
    const { fileData, fileName } = req.body;
    if (!fileData) return res.status(400).json({ error: 'فایلی ارسال نشده است' });

    // 1. استخراج دیتای خالص و تبدیل به بافر (Buffer)
    const base64Data = fileData.replace(/^data:([A-Za-z-+/]+);base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    // 2. ساخت یک IV (بردار مقداردهی اولیه) تصادفی برای امنیت بیشتر
    const iv = crypto.randomBytes(16);
    
    // 3. رمزنگاری بافر
    const cipher = crypto.createCipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
    const encryptedBuffer = Buffer.concat([cipher.update(buffer), cipher.final()]);

    // 4. ترکیب IV و دیتای رمز شده برای ذخیره (برای رمزگشایی به IV نیاز داریم)
    const finalDataToSave = Buffer.concat([iv, encryptedBuffer]);

    // 5. ذخیره در هارد (با پسوند دلخواه یا بدون پسوند برای امنیت بیشتر)
    const ext = fileName.split('.').pop();
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9) + '.enc'; // پسوند enc
    
    const uploadDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
    
    fs.writeFileSync(path.join(uploadDir, uniqueName), finalDataToSave);

    // 6. برگرداندن آدرس روتِ رمزگشایی
    const fileUrl = `${req.protocol}://${req.get('host')}/api/media/${uniqueName}`;
    res.json({ url: fileUrl });

  } catch (error) {
    console.error('خطا در آپلود:', error);
    res.status(500).json({ error: 'خطا در ذخیره فایل' });
  }
});

// --- روت جدید برای نمایش و رمزگشایی فایل ---
app.get('/api/media/:filename', (req, res) => {
  try {
    const filePath = path.join(process.cwd(), 'uploads', req.params.filename);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).send('فایل پیدا نشد');
    }

    // 1. خواندن فایل رمز شده از هارد
    const encryptedData = fs.readFileSync(filePath);

    // 2. جدا کردن 16 بایت اول به عنوان IV
    const iv = encryptedData.subarray(0, 16);
    const actualEncryptedContent = encryptedData.subarray(16);

    // 3. رمزگشایی
    const decipher = crypto.createDecipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
    const decryptedBuffer = Buffer.concat([decipher.update(actualEncryptedContent), decipher.final()]);

    // 4. ارسال فایل به کلاینت (می‌توانید Content-Type را داینامیک کنید)
    res.setHeader('Content-Type', 'image/jpeg'); // فرض بر این است که فایل عکس است
    res.send(decryptedBuffer);

  } catch (error) {
    console.error('خطا در رمزگشایی:', error);
    res.status(500).send('خطا در بارگذاری فایل');
  }
});

// مسیرهای اصلی
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

initSocketService(server, corsOptions);

server.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});

