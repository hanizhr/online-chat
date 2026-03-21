import { Server } from 'socket.io';
import {
  saveMessage, getHistory, markMessagesAsRead,
  markMessageAsDelivered, getRecentChats
} from '../models/message.model.js';

const socketToUser = new Map();
const userSockets = new Map();

const addUserSocket = (username, socketId) => {
  socketToUser.set(socketId, username);
  if (!userSockets.has(username)) {
    userSockets.set(username, new Set());
  }
  userSockets.get(username).add(socketId);
};

const removeUserSocket = (socketId) => {
  const username = socketToUser.get(socketId);
  if (username) {
    const sockets = userSockets.get(username);
    if (sockets) {
      sockets.delete(socketId);
      if (sockets.size === 0) {
        userSockets.delete(username);
      }
    }
    socketToUser.delete(socketId);
  }
};

const getOnlineUsernames = () => Array.from(userSockets.keys());

// این خط در فایل شما حذف شده بود که باعث ارور سرور میشد
export const initSocketService = (server, corsOptions) => {
  const io = new Server(server, { cors: corsOptions });

  const emitToUser = (username, event, data) => {
    const sockets = userSockets.get(username);
    if (sockets) {
      sockets.forEach(socketId => {
        io.to(socketId).emit(event, data);
      });
      return true;
    }
    return false;
  };

  io.on('connection', (socket) => {
    
    // ۱. هندلر login
    socket.on('login', async ({ username }) => {
      if (!username) return;
      addUserSocket(username, socket.id);

      try {
        // ✅ حالا اینجا از await استفاده می‌کنیم تا اول اطلاعات از دیتابیس بیاید
        const chats = await getRecentChats(username); 
        
        // ✅ بعد اطلاعات را به فرانت‌اند می‌فرستیم
        socket.emit('recentChats', chats);
        
        io.emit('onlineUsers', getOnlineUsernames());
      } catch (error) {
        console.error("Error getting recent chats:", error);
      }
    });

    // ۲. هندلر getHistory
    socket.on('getHistory', async ({ user1, user2 }) => {
      const history = await getHistory(user1, user2);
      socket.emit('history', history);

      const hasUnread = await markMessagesAsRead(user2, user1);
      if (hasUnread) {
        emitToUser(user2, 'message:read', { by: user1 });
        
        const recentChats1 = await getRecentChats(user1);
        const recentChats2 = await getRecentChats(user2);
        
        socket.emit('recentChats', recentChats1);
        emitToUser(user2, 'recentChats', recentChats2);
      }
    });
    // برای getrecentchat 
    socket.on('getRecentChats', async () => {
      const username = socketToUser.get(socket.id);
      if (!username) return;

      try {
        const chats = await getRecentChats(username);
        socket.emit('recentChats', chats);
      } catch (error) {
        console.error("Error manual fetching recent chats:", error);
      }
    });
    // ۳. هندلر پیام‌های private
    // socket.on('private', async (data) => {
    //   const from = socketToUser.get(socket.id);
    //   const {
    //     to,
    //     clientId = Date.now().toString(),
    //     ciphertext,
    //     iv,
    //     algorithm = 'AES-GCM',
    //     keyId = null,
    //     encryptedSessionKey = null,
    //     version = 1
    //   } = data;

    //   if (!from || !to || !ciphertext || !iv) {
    //     console.log('invalid encrypted private payload');
    //     return;
    //   }
      

    //   // اصلاح نام‌ها به fromUser و toUser برای دیتابیس LibSQL
    //   const payload = {
    //     clientId,
    //     fromUser: from,
    //     toUser: to,
    //     ciphertext,
    //     iv,
    //     algorithm,
    //     keyId,
    //     encryptedSessionKey,
    //     version,
    //     file: null,
    //     fileOriginal: null,
    //     time: new Date().toISOString(),
    //     delivered: 0,
    //     read: 0
    //   };

    //   try {
    //     // افزودن await برای منتظر ماندن دیتابیس
    //     payload.id = await saveMessage(payload);

    //     socket.emit('message:ack', {
    //       clientId,
    //       messageId: payload.id,
    //       time: payload.time,
    //       status: 'sent'
    //     });

    //     const isDelivered = emitToUser(to, 'private', payload);

    //     if (isDelivered) {
    //       await markMessageAsDelivered(payload.id);
    //       socket.emit('message:delivered', {
    //         messageId: payload.id,
    //         clientId,
    //         to
    //       });
    //     }

    //     const recentFrom = await getRecentChats(from);
    //     const recentTo = await getRecentChats(to);

    //     emitToUser(from, 'recentChats', recentFrom);
    //     emitToUser(to, 'recentChats', recentTo);

    //   } catch (error) {
    //     console.error("❌ Database Error in saveMessage:", error);
    //   }
    // });
    socket.on('private', async (data) => {
  const from = socketToUser.get(socket.id);
  const {
    to,
    clientId = Date.now().toString(),
    // ── محتوای پیام ──
    content = '',
    messageType = 'text',   // ← اضافه شد
    mediaUrl = '',          // ← اضافه شد
    // ── رمزنگاری ──
    ciphertext = null,
    iv = null,
    algorithm = 'AES-GCM',
    keyId = null,
    encryptedSessionKey = null,
    version = 1,
  } = data;

  if (!from || !to) {
    console.log('invalid private payload');
    return;
  }

  const payload = {
    clientId,
    fromUser: from,
    toUser: to,
    content,
    messageType,            // ← اضافه شد
    mediaUrl,               // ← اضافه شد
    ciphertext,
    iv,
    algorithm,
    keyId,
    encryptedSessionKey,
    encryptionVersion: version,
    isRead: 0,
    isDelivered: 0,
    createdAt: new Date().toISOString(),
  };

  // ذخیره در DB
  const id = await saveMessage(payload);
  payload.id = id;

  // ack به فرستنده
  socket.emit('message:ack', {
    clientId,
    messageId: id,
    time: payload.createdAt,
    status: 'sent',
  });

  // ارسال به گیرنده
  const delivered = emitToUser(to, 'private', payload);
  if (delivered) {
    await markMessageAsDelivered(id);
    socket.emit('message:delivered', { messageId: id, clientId, to });
  }

  // آپدیت recentChats هر دو طرف
  emitToUser(from, 'recentChats', await getRecentChats(from));
  emitToUser(to, 'recentChats', await getRecentChats(to));
});

    // ۴. هندلر خوانده شدن پیام‌ها
    socket.on('messages:read', async ({ chatUser }) => {
      const me = socketToUser.get(socket.id);
      if (!me) return;

      const hasUnread = await markMessagesAsRead(chatUser, me);
      if (hasUnread) {
        emitToUser(chatUser, 'message:read', { by: me });
        
        const recentChatsMe = await getRecentChats(me);
        const recentChatsUser = await getRecentChats(chatUser);
        
        socket.emit('recentChats', recentChatsMe);
        emitToUser(chatUser, 'recentChats', recentChatsUser);
      }
    });

    // ۵. هندلر قطع اتصال
    socket.on('disconnect', () => {
      removeUserSocket(socket.id);
      io.emit('onlineUsers', getOnlineUsernames());
    });
  });
};
