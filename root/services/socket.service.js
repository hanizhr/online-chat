import { Server } from 'socket.io';
import {
  saveMessage, getHistory, markMessagesAsRead,
  markMessageAsDelivered, getRecentChats
} from '../models/message.model.js';

const socketToUser = new Map();
const userSockets = new Map();

// توابع نگاشت با userId
const addUserSocket = (userId, socketId) => {
  socketToUser.set(socketId, userId);
  if (!userSockets.has(userId)) {
    userSockets.set(userId, new Set());
  }
  userSockets.get(userId).add(socketId);
};

const removeUserSocket = (socketId) => {
  const userId = socketToUser.get(socketId);
  if (userId) {
    const sockets = userSockets.get(userId);
    if (sockets) {
      sockets.delete(socketId);
      if (sockets.size === 0) {
        userSockets.delete(userId);
      }
    }
    socketToUser.delete(socketId);
  }
};

const getOnlineUserIds = () => Array.from(userSockets.keys());

export const initSocketService = (server, corsOptions) => {
  const io = new Server(server, { cors: corsOptions });

  const emitToUser = (userId, event, data) => {
    const sockets = userSockets.get(userId);
    if (sockets) {
      sockets.forEach(socketId => {
        io.to(socketId).emit(event, data);
      });
      return true;
    }
    return false;
  };

  io.on('connection', (socket) => {
    
    // ۱. هندلر login (فرانت‌اند باید userId پاس بدهد)
    socket.on('login', async ({ userId }) => {
      if (!userId) return;
      addUserSocket(userId, socket.id);

      try {
        const chats = await getRecentChats(userId); 
        socket.emit('recentChats', chats);
        
        // ارسال لیست آیدی‌های آنلاین
        io.emit('onlineUsers', getOnlineUserIds());
      } catch (error) {
        console.error("Error getting recent chats:", error);
      }
    });

    // ۲. هندلر getHistory
    socket.on('getHistory', async ({ userId1, userId2 }) => {
      const history = await getHistory(userId1, userId2);
      socket.emit('history', history);

      const hasUnread = await markMessagesAsRead(userId2, userId1);
      if (hasUnread) {
        emitToUser(userId2, 'message:read', { by: userId1 });
        
        const recentChats1 = await getRecentChats(userId1);
        const recentChats2 = await getRecentChats(userId2);
        
        socket.emit('recentChats', recentChats1);
        emitToUser(userId2, 'recentChats', recentChats2);
      }
    });

    // ۳. رفرش دستی
    socket.on('getRecentChats', async () => {
      const userId = socketToUser.get(socket.id);
      if (!userId) return;
      try {
        const chats = await getRecentChats(userId);
        socket.emit('recentChats', chats);
      } catch (error) {
        console.error("Error manual fetching recent chats:", error);
      }
    });

    // ۴. پیام خصوصی (فرانت‌اند در قسمت to باید userId مقصد را بفرستد)
    socket.on('private', async (data) => {
      const fromUserId = socketToUser.get(socket.id);
      const {
        to: toUserId,
        clientId = Date.now().toString(),
        content = '',
        messageType = 'text',
        mediaUrl = '',
        ciphertext = null,
        iv = null,
        algorithm = 'AES-GCM',
        keyId = null,
        encryptedSessionKey = null,
        version = 1,
      } = data;

      if (!fromUserId || !toUserId) {
        console.log('invalid private payload');
        return;
      }

      const payload = {
        clientId,
        fromUserId,
        toUserId,
        content,
        messageType,
        mediaUrl,
        ciphertext,
        iv,
        algorithm,
        keyId,
        encryptedSessionKey,
        encryptionVersion: version,
        isRead: 0,
        isDelivered: 0
      };

      const id = await saveMessage(payload);
      payload.id = id;

      socket.emit('message:ack', {
        clientId,
        messageId: id,
        time: payload.createdAt || new Date().toISOString(),
        status: 'sent'
      });

      const delivered = emitToUser(toUserId, 'message', payload);
      if (delivered) {
        await markMessageAsDelivered(id);
      }
    });

    socket.on('disconnect', () => {
      removeUserSocket(socket.id);
      io.emit('onlineUsers', getOnlineUserIds());
    });
  });
};
