import 'dotenv/config';
import express from 'express';
import http from 'http';
import session from 'express-session';
import cors from 'cors';
import path from 'path';  

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import mediaRoutes from './routes/media.routes.js';
import { initSocketService } from './services/socket.service.js';
import { initDb } from './config/database.js'; 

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

app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ limit: '500mb', extended: true }));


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
  console.log(`🚀 Server 🚀 is running on http://localhost:${PORT}`);
});

