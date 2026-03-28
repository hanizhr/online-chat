import { createClient } from '@libsql/client';

// اتصال به دیتابیس محلی (فایل chat.db به صورت خودکار ساخته می‌شود)
export const client = createClient({
  url: "file:../chat.db"
});

// تابع ساخت جداول دیتابیس
export const initDb = async () => {
  try {
    // ۱. ساخت جدول کاربران
    await client.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        profilePic TEXT DEFAULT ''
      )
    `);

    // ۲. ساخت جدول پیام‌ها 
    await client.execute(`
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,             
        clientId TEXT,                   
        fromUser TEXT NOT NULL,          
        toUser TEXT NOT NULL,            
        
        content TEXT DEFAULT '',         
        messageType TEXT DEFAULT 'text', 
        mediaUrl TEXT DEFAULT '',        
        
        ciphertext TEXT,                 
        iv TEXT,                         
        algorithm TEXT,                  
        keyId TEXT,                      
        encryptedSessionKey TEXT,        
        encryptionVersion INTEGER DEFAULT 1, 
        
        isRead INTEGER DEFAULT 0,        
        isDelivered INTEGER DEFAULT 0,   
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('✅ دیتابیس LibSQL با موفقیت متصل و جداول بررسی شدند.');
  } catch (error) {
    console.error('❌ خطا در راه‌اندازی دیتابیس:', error);
  }
};
