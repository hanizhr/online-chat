// import { readDb, writeDb } from '../config/database.js';

// export const saveMessage = (payload) => {
//   const db = readDb();
//   if (!db.messages) db.messages = [];

//   const newMessage = {
//     id: Date.now(), // در دیتابیس جیسون از تایم‌استمپ به عنوان آیدی یکتا استفاده می‌کنیم
//     client_id: payload.clientId,
//     from_user: payload.from,
//     to_user: payload.to,
//     text: payload.message,
//     file: payload.file || null,
//     file_original: payload.fileOriginal || null,
//     timestamp: payload.time || new Date().toISOString(),
//     delivered: payload.delivered || 0,
//     read: payload.read || 0
//   };

//   db.messages.push(newMessage);
//   writeDb(db);
  
//   // خروجی آیدی پیام ذخیره شده است (معادل info.lastInsertRowid در SQLite)
//   return newMessage.id; 
// };

// export const getHistory = (user1, user2, limit = 100) => {
//   const db = readDb();
//   if (!db.messages) return [];

//   // فیلتر پیام‌های بین دو کاربر
//   const history = db.messages.filter(msg => 
//     (msg.from_user === user1 && msg.to_user === user2) ||
//     (msg.from_user === user2 && msg.to_user === user1)
//   );

//   // مرتب‌سازی بر اساس زمان (قدیمی به جدید)
//   history.sort((a, b) => new Date(a.time) - new Date(b.time));

//   return history.slice(-limit);
// };

// export const markMessagesAsRead = (fromUser, toUser) => {
//   const db = readDb();
//   if (!db.messages) return false;

//   let isUpdated = false;

//   db.messages.forEach(msg => {
//     if (msg.from_user === fromUser && msg.to_user === toUser && msg.read === 0) {
//       msg.read = 1;
//       msg.delivered = 1;
//       isUpdated = true;
//     }
//   });

//   if (isUpdated) {
//     writeDb(db);
//   }
  
//   // برگرداندن true در صورت تغییر (معادل result.changes > 0)
//   return isUpdated; 
// };

// export const markMessageAsDelivered = (messageId) => {
//   const db = readDb();
//   if (!db.messages) return;

//   // پیدا کردن پیام با آیدی (ممکن است استرینگ یا عدد باشد)
//   const msg = db.messages.find(m => m.id === messageId || m.id === Number(messageId));
  
//   if (msg && msg.delivered === 0) {
//     msg.delivered = 1;
//     writeDb(db);
//   }
// };

// export const getRecentChats = (username) => {
//   const db = readDb();
//   if (!db.messages) return [];

//   // فیلتر کردن تمام پیام‌هایی که کاربر در آن‌ها فرستنده یا گیرنده بوده است
//   const userMessages = db.messages.filter(msg => 
//     msg.from_user === username || msg.to_user === username
//   );

//   const chatsMap = new Map();

//   // گروه‌بندی پیام‌ها بر اساس شخص مقابل (شبیه‌سازی GROUP BY)
//   userMessages.forEach(msg => {
//     // پیدا کردن نام شخص مقابل در چت
//     const chat_with = msg.from_user === username ? msg.to_user : msg.from_user;
//     const existing = chatsMap.get(chat_with);

//     // اگر چتی با این شخص ثبت نشده بود، یا پیام فعلی جدیدتر از پیام ثبت شده بود
//     if (!existing || new Date(msg.time) > new Date(existing.last_time)) {
//       chatsMap.set(chat_with, {
//         chat_with: chat_with,
//         last_time: msg.time,
//         message: msg.message,
//         read: msg.read,
//         delivered: msg.delivered,
//         from_user: msg.from_user
//       });
//     }

//   });
  

//   // تبدیل Map به آرایه و مرتب‌سازی بر اساس زمان آخرین پیام (جدید به قدیمی)
//   const recentChats = Array.from(chatsMap.values());
//   recentChats.sort((a, b) => new Date(b.last_time) - new Date(a.last_time));

//   return recentChats;
// };

import { readDb, writeDb } from '../config/database.js';

export const saveMessage = (payload) => {
  const db = readDb();
  if (!db.messages) db.messages = [];

  const newMessage = {
    id: Date.now(),
    client_id: payload.clientId,
    from_user: payload.from,
    to_user: payload.to,

    // --- E2EE fields ---
    ciphertext: payload.ciphertext,
    iv: payload.iv,
    algorithm: payload.algorithm || 'AES-GCM',
    key_id: payload.keyId || null,
    encrypted_session_key: payload.encryptedSessionKey || null,
    version: payload.version || 1,

    file: payload.file || null,
    file_original: payload.fileOriginal || null,
    time: payload.time || new Date().toISOString(),
    delivered: payload.delivered || 0,
    read: payload.read || 0
  };

  db.messages.push(newMessage);
  writeDb(db);

  return newMessage.id;
};

export const getHistory = (user1, user2, limit = 100) => {
  const db = readDb();
  if (!db.messages) return [];

  const history = db.messages.filter(msg =>
    (msg.from_user === user1 && msg.to_user === user2) ||
    (msg.from_user === user2 && msg.to_user === user1)
  );

  history.sort((a, b) => new Date(a.time) - new Date(b.time));

  return history.slice(-limit).map(msg => ({
    id: msg.id,
    clientId: msg.client_id,
    from: msg.from_user,
    to: msg.to_user,

    ciphertext: msg.ciphertext,
    iv: msg.iv,
    algorithm: msg.algorithm,
    keyId: msg.key_id,
    encryptedSessionKey: msg.encrypted_session_key,
    version: msg.version || 1,

    file: msg.file,
    fileOriginal: msg.file_original,
    time: msg.time,
    delivered: msg.delivered,
    read: msg.read
  }));
};

export const markMessagesAsRead = (fromUser, toUser) => {
  const db = readDb();
  if (!db.messages) return false;

  let isUpdated = false;

  db.messages.forEach(msg => {
    if (msg.from_user === fromUser && msg.to_user === toUser && msg.read === 0) {
      msg.read = 1;
      msg.delivered = 1;
      isUpdated = true;
    }
  });

  if (isUpdated) {
    writeDb(db);
  }

  return isUpdated;
};

export const markMessageAsDelivered = (messageId) => {
  const db = readDb();
  if (!db.messages) return;

  const msg = db.messages.find(m => m.id === messageId || m.id === Number(messageId));

  if (msg && msg.delivered === 0) {
    msg.delivered = 1;
    writeDb(db);
  }
};

export const getRecentChats = (username) => {
  const db = readDb();
  if (!db.messages) return [];

  const userMessages = db.messages.filter(msg =>
    msg.from_user === username || msg.to_user === username
  );

  const chatsMap = new Map();

  userMessages.forEach(msg => {
    const chat_with = msg.from_user === username ? msg.to_user : msg.from_user;
    const existing = chatsMap.get(chat_with);

    if (!existing || new Date(msg.time) > new Date(existing.last_time)) {
      chatsMap.set(chat_with, {
        chat_with: chat_with,
        last_time: msg.time,

        // plaintext preview حذف شد
        hasEncryptedMessage: !!msg.ciphertext,

        read: msg.read,
        delivered: msg.delivered,
        from_user: msg.from_user
      });
      // console.log(chat_with)
    }
  });

  const recentChats = Array.from(chatsMap.values());
  recentChats.sort((a, b) => new Date(b.last_time) - new Date(a.last_time));
  // console.log(recentChats)
  return recentChats;
};
