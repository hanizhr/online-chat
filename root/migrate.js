import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { client } from '../config/database.js';// آدرس فایل دیتابیس LibSQL شما

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const migrateData = async () => {
  try {
    console.log("شروع عملیات انتقال داده‌ها...");

    // ۱. خواندن اطلاعات از فایل قدیمی
    const clientPath = path.join(__dirname, 'database.json');
    if (!fs.existsSync(clientPath)) {
      console.log("فایل database.json پیدا نشد!");
      return;
    }
    
    const fileData = fs.readFileSync(clientPath, 'utf8');
    const oldclient = JSON.parse(fileData);

    // ۲. انتقال کاربران
    if (oldclient.users && oldclient.users.length > 0) {
      console.log(`در حال انتقال ${oldclient.users.length} کاربر...`);
      for (const user of oldclient.users) {
        try {
          // بررسی اینکه کاربر از قبل وجود نداشته باشد
          const checkUser = await client.execute({
            sql: `SELECT id FROM users WHERE username = ?`,
            args: [user.username]
          });

          if (checkUser.rows.length === 0) {
            await client.execute({
              sql: `INSERT INTO users (id, username, password, profilePic) VALUES (?, ?, ?, ?)`,
              // اگر آیدی نداشت، یک آیدی جدید می‌سازیم
              args: [user.id || crypto.randomUUID(), user.username, user.password, '']
            });
          }
        } catch (err) {
          console.error(`خطا در انتقال کاربر ${user.username}:`, err.message);
        }
      }
      console.log("انتقال کاربران تمام شد.");
    }

    // ۳. انتقال پیام‌ها
    if (oldclient.messages && oldclient.messages.length > 0) {
      console.log(`در حال انتقال ${oldclient.messages.length} پیام...`);
      for (const msg of oldclient.messages) {
        try {
          // هماهنگ سازی زمان (چون در فایل شما بعضی‌ها time و بعضی timestamp بودند)
          const messageTime = msg.timestamp || msg.time || new Date().toISOString();
          
          // مدیریت پیام‌های متنی ساده و رمزنگاری شده
          const textContent = msg.text || '';
          
          await client.execute({
            sql: `INSERT INTO messages 
              (id, client_id, from_user, to_user, text, ciphertext, iv, algorithm, key_id, timestamp, delivered, read) 
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [
              msg.id, 
              msg.client_id || '', 
              msg.from_user, 
              msg.to_user, 
              textContent,
              msg.ciphertext || null,
              msg.iv || null,
              msg.algorithm || null,
              msg.key_id || null,
              messageTime, 
              msg.delivered || 0, 
              msg.read || 0
            ]
          });
        } catch (err) {
           // نادیده گرفتن خطای تکراری بودن پیام (در صورت اجرای چندباره اسکریپت)
           if (!err.message.includes("UNIQUE constraint failed")) {
               console.error(`خطا در انتقال پیام ${msg.id}:`, err.message);
           }
        }
      }
      console.log("انتقال پیام‌ها تمام شد.");
    }

    console.log("✅ مهاجرت داده‌ها با موفقیت به پایان رسید!");

  } catch (error) {
    console.error("❌ خطای کلی در عملیات مهاجرت:", error);
  }
};

migrateData();


//برای مهاجرت دیتابیس