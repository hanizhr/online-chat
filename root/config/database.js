import { createClient } from '@libsql/client';

export const client = createClient({
  url: "file:../chat.db"
});

export const initDb = async () => {
  try {
    await client.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        fn TEXT NOT NULL,
        ln TEXT NOT NULL,
        profilePic TEXT DEFAULT ''
      )
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,             
        clientId TEXT,                   
        fromUserId TEXT NOT NULL,          /* تغییر کرد */
        toUserId TEXT NOT NULL,            /* تغییر کرد */
        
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
