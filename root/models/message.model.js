import { client } from '../config/database.js';

// ۱. ذخیره پیام رمزنگاری شده در دیتابیس
export const saveMessage = async (payload) => {
  const id = payload.id || Date.now().toString();
  const clientId = payload.clientId || id;
  const {
    fromUser,
    toUser,
    content = '',
    messageType = 'text',
    mediaUrl = '',
    ciphertext = null,
    iv = null,
    algorithm = 'AES-GCM',
    keyId = null,
    encryptedSessionKey = null,
    encryptionVersion = 1,
    isRead = 0,
    isDelivered = 0,
    createdAt = new Date().toISOString()
  } = payload;

  await client.execute({
    sql: `INSERT INTO messages (
      id, clientId, fromUser, toUser, content, messageType, mediaUrl, ciphertext, iv, algorithm, keyId, encryptedSessionKey, encryptionVersion, isRead, isDelivered, createdAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id, clientId, fromUser, toUser, content, messageType, mediaUrl, ciphertext, iv, algorithm, keyId, encryptedSessionKey, encryptionVersion, isRead, isDelivered, createdAt
    ]
  });

  return id; 
};

// ۲. دریافت تاریخچه پیام‌های دو کاربر
export const getHistory = async (user1, user2) => {
  const result = await client.execute({
    sql: `SELECT * FROM messages 
          WHERE (fromUser = ? AND toUser = ?) OR (fromUser = ? AND toUser = ?) 
          ORDER BY createdAt ASC`,
    args: [user1, user2, user2, user1]
  });
  
  return result.rows;
};

// ۳. تیک آبی (خوانده شده)
export const markMessagesAsRead = async (fromUser, toUser) => {
  const result = await client.execute({
    sql: `UPDATE messages SET isRead = 1 WHERE fromUser = ? AND toUser = ? AND isRead = 0`,
    args: [fromUser, toUser]
  });
  
  return result.rowsAffected > 0;
};

// ۴. تیک دوم (دریافت شده)
export const markMessageAsDelivered = async (messageId) => {
  const result = await client.execute({
    sql: `UPDATE messages SET isDelivered = 1 WHERE id = ?`,
    args: [messageId]
  });
  
  return result.rowsAffected > 0;
};

// ۵. دریافت لیست آخرین چت‌ها (Recent Chats)
export const getRecentChats = async (username) => {
  const result = await client.execute({
    sql: `SELECT * FROM messages WHERE fromUser = ? OR toUser = ? ORDER BY createdAt DESC`,
    args: [username, username]
  });

  const messages = result.rows;
  const chatsMap = new Map();

  messages.forEach(msg => {
    const otherUser = msg.fromUser === username ? msg.toUser : msg.fromUser;
    
    if (!chatsMap.has(otherUser)) {
      let lastMsgText = msg.content;
      if (msg.messageType !== 'text') {
        lastMsgText = `[${msg.messageType}]`;
      } else if (msg.ciphertext) {
        lastMsgText = 'پیام رمزنگاری شده';
      }

      chatsMap.set(otherUser, {
        contact: otherUser,
        lastMessage: lastMsgText,
        timestamp: msg.createdAt,
        unreadCount: (msg.toUser === username && msg.isRead === 0) ? 1 : 0
      });
    } else {
      if (msg.toUser === username && msg.isRead === 0) {
        chatsMap.get(otherUser).unreadCount++;
      }
    }
  });

  return Array.from(chatsMap.values());
};
