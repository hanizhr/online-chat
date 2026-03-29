
import { client } from '../config/database.js';

// ۱. ذخیره پیام
export const saveMessage = async (payload) => {
  const id = payload.id || Date.now().toString();
  const clientId = payload.clientId || id;
  const {
    fromUserId,
    toUserId,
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
      id, clientId, fromUserId, toUserId, content, messageType, mediaUrl, ciphertext, iv, algorithm, keyId, encryptedSessionKey, encryptionVersion, isRead, isDelivered, createdAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id, clientId, fromUserId, toUserId, content, messageType, mediaUrl, ciphertext, iv, algorithm, keyId, encryptedSessionKey, encryptionVersion, isRead, isDelivered, createdAt
    ]
  });

  return id; 
};

// ۲. تاریخچه دو کاربر (براساس ID)
export const getHistory = async (userId1, userId2) => {
  const result = await client.execute({
    sql: `SELECT * FROM messages 
          WHERE (fromUserId = ? AND toUserId = ?) OR (fromUserId = ? AND toUserId = ?) 
          ORDER BY createdAt ASC`,
    args: [userId1, userId2, userId2, userId1]
  });
  
  return result.rows;
};

// ۳. تیک آبی (خوانده شده)
export const markMessagesAsRead = async (fromUserId, toUserId) => {
  const result = await client.execute({
    sql: `UPDATE messages SET isRead = 1 WHERE fromUserId = ? AND toUserId = ? AND isRead = 0`,
    args: [fromUserId, toUserId]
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

// // ۵. دریافت لیست آخرین چت‌ها (با JOIN برای واکشی نام کاربری فعلی مخاطب)
export const getRecentChats = async (userId) => {
  const result = await client.execute({
    sql: `
      SELECT m.*, 
             u.username as contactUsername, 
             u.profilePic as contactProfilePic,
             u.id as contactId
      FROM messages m
      JOIN users u ON u.id = CASE WHEN m.fromUserId = ? THEN m.toUserId ELSE m.fromUserId END
      WHERE m.fromUserId = ? OR m.toUserId = ? 
      ORDER BY m.createdAt DESC
    `,
    args: [userId, userId, userId]
  });

  const messages = result.rows;
  const chatsMap = new Map();

  messages.forEach(msg => {
    const contactId = msg.contactId;
    
    if (!chatsMap.has(contactId)) {
      let lastMsgText = msg.content;
      if (msg.messageType !== 'text') {
        lastMsgText = `[${msg.messageType}]`;
      } else if (msg.ciphertext) {
        lastMsgText = 'پیام رمزنگاری شده';
      }

      chatsMap.set(contactId, {
        contactId: contactId,                // ID مخاطب
        contactUsername: msg.contactUsername, // نام کاربری همیشه آپدیت‌شده
        contactProfilePic: msg.contactProfilePic,
        lastMessage: lastMsgText,
        timestamp: msg.createdAt,
        unreadCount: (msg.toUserId === userId && msg.isRead === 0) ? 1 : 0
      });
    } else {
      if (msg.toUserId === userId && msg.isRead === 0) {
        chatsMap.get(contactId).unreadCount++;
      }
    }
  });

  return Array.from(chatsMap.values());
};

// export const getRecentChats = async (userId) => {
//   const result = await client.execute({
//     sql: `
//       SELECT 
//         m.*,
//         CASE 
//           WHEN m.fromUser = ? THEN m.toUser
//           ELSE m.fromUser
//         END AS contactId,
//         u.username AS contactUsername
//       FROM messages m
//       JOIN users u ON u.id = CASE 
//         WHEN m.fromUser = ? THEN m.toUser
//         ELSE m.fromUser
//       END
//       WHERE m.fromUser = ? OR m.toUser = ?
//       ORDER BY m.createdAt DESC
//     `,
//     args: [userId, userId, userId, userId]
//   });

//   const messages = result.rows;
//   const chatsMap = new Map();

//   messages.forEach(msg => {
//     const contactId = msg.contactId;
    
//     if (!chatsMap.has(contactId)) {
//       let lastMsgText = msg.content;
//       if (msg.messageType !== 'text') {
//         lastMsgText = `[${msg.messageType}]`;
//       } else if (msg.ciphertext) {
//         lastMsgText = 'پیام رمزنگاری شده';
//       }

//       chatsMap.set(contactId, {
//         id: contactId,
//         contactId: contactId,
//         contactUsername: msg.contactUsername,
//         username: msg.contactUsername, // برای سازگاری با فرانت‌اند
//         lastMessage: lastMsgText,
//         timestamp: msg.createdAt,
//         unreadCount: (msg.toUser === userId && msg.isRead === 0) ? 1 : 0
//       });
//     } else {
//       if (msg.toUser === userId && msg.isRead === 0) {
//         chatsMap.get(contactId).unreadCount++;
//       }
//     }
//   });

//   return Array.from(chatsMap.values());
// };
