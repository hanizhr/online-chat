// import { Server } from 'socket.io';
// import { 
//   saveMessage, getHistory, markMessagesAsRead, 
//   markMessageAsDelivered, getRecentChats 
// } from '../models/message.model.js';

// const socketToUser = new Map();
// const userSockets = new Map();

// const addUserSocket = (username, socketId) => {
//   socketToUser.set(socketId, username);
//   if (!userSockets.has(username)) {
//     userSockets.set(username, new Set());
//   }
//   userSockets.get(username).add(socketId);
// };

// const removeUserSocket = (socketId) => {
//   const username = socketToUser.get(socketId);
//   if (username) {
//     const sockets = userSockets.get(username);
//     if (sockets) {
//       sockets.delete(socketId);
//       if (sockets.size === 0) {
//         userSockets.delete(username);
//       }
//     }
//     socketToUser.delete(socketId);
//   }
// };

// const getOnlineUsernames = () => Array.from(userSockets.keys());

// export const initSocketService = (server, corsOptions) => {
//   const io = new Server(server, { cors: corsOptions });

//   const emitToUser = (username, event, data) => {
//     const sockets = userSockets.get(username);
//     if (sockets) {
//       sockets.forEach(socketId => {
//         io.to(socketId).emit(event, data);
//       });
//       return true;
//     }
//     return false;
//   };

//   io.on('connection', (socket) => {
//     socket.on('login', ({ username }) => {
//       if (!username) return;
//       addUserSocket(username, socket.id);
      
//       socket.emit('recentChats', getRecentChats(username));
//       io.emit('onlineUsers', getOnlineUsernames());
//     });

//     socket.on('getHistory', ({ user1, user2 }) => {
//       const history = getHistory(user1, user2);
//       socket.emit('history', history);

//       const hasUnread = markMessagesAsRead(user2, user1);
//       if (hasUnread) {
//         emitToUser(user2, 'message:read', { by: user1 });
//         socket.emit('recentChats', getRecentChats(user1));
//         emitToUser(user2, 'recentChats', getRecentChats(user2));
//       }
//     });

//     socket.on('private', (data) => {
//       const from = socketToUser.get(socket.id);
//       const { to, message, clientId = Date.now().toString() } = data;
      
//       if (!from || !to || !message) {console.log("بیا به socket.service"); return;};

//       const payload = {
//         clientId, from, to, message,
//         file: null, fileOriginal: null,
//         time: new Date().toISOString(),
//         delivered: 0, read: 0
//       };

//       payload.id = saveMessage(payload);

//       socket.emit('message:ack', { clientId, messageId: payload.id, time: payload.time, status: 'sent' });

//       const isDelivered = emitToUser(to, 'private', payload);
      
//       if (isDelivered) {
//         markMessageAsDelivered(payload.id);
//         socket.emit('message:delivered', { messageId: payload.id, clientId, to });
//       }

//       emitToUser(from, 'recentChats', getRecentChats(from));
//       emitToUser(to, 'recentChats', getRecentChats(to));
//     });

//     socket.on('messages:read', ({ chatUser }) => {
//       const me = socketToUser.get(socket.id);
//       if (!me) return;

//       const hasUnread = markMessagesAsRead(chatUser, me);
//       if (hasUnread) {
//         emitToUser(chatUser, 'message:read', { by: me });
//         socket.emit('recentChats', getRecentChats(me));
//         emitToUser(chatUser, 'recentChats', getRecentChats(chatUser));
//       }
//     });

//     socket.on('disconnect', () => {
//       removeUserSocket(socket.id);
//       io.emit('onlineUsers', getOnlineUsernames());
//     });
//   });
// };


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
    socket.on('login', ({ username }) => {
      if (!username) return;
      addUserSocket(username, socket.id);

      socket.emit('recentChats', getRecentChats(username));
      io.emit('onlineUsers', getOnlineUsernames());
    });

    socket.on('getHistory', ({ user1, user2 }) => {
      const history = getHistory(user1, user2);
      socket.emit('history', history);

      const hasUnread = markMessagesAsRead(user2, user1);
      if (hasUnread) {
        emitToUser(user2, 'message:read', { by: user1 });
        socket.emit('recentChats', getRecentChats(user1));
        emitToUser(user2, 'recentChats', getRecentChats(user2));
      }
    });

    socket.on('private', (data) => {
      const from = socketToUser.get(socket.id);
      const {
        to,
        clientId = Date.now().toString(),
        ciphertext,
        iv,
        algorithm = 'AES-GCM',
        keyId = null,
        encryptedSessionKey = null,
        version = 1
      } = data;

      if (!from || !to || !ciphertext || !iv) {
        console.log('invalid encrypted private payload');
        return;
      }

      const payload = {
        clientId,
        from,
        to,
        ciphertext,
        iv,
        algorithm,
        keyId,
        encryptedSessionKey,
        version,
        file: null,
        fileOriginal: null,
        time: new Date().toISOString(),
        delivered: 0,
        read: 0
      };

      payload.id = saveMessage(payload);

      socket.emit('message:ack', {
        clientId,
        messageId: payload.id,
        time: payload.time,
        status: 'sent'
      });

      const isDelivered = emitToUser(to, 'private', payload);

      if (isDelivered) {
        markMessageAsDelivered(payload.id);
        socket.emit('message:delivered', {
          messageId: payload.id,
          clientId,
          to
        });
      }

      emitToUser(from, 'recentChats', getRecentChats(from));
      emitToUser(to, 'recentChats', getRecentChats(to));
    });

    socket.on('messages:read', ({ chatUser }) => {
      const me = socketToUser.get(socket.id);
      if (!me) return;

      const hasUnread = markMessagesAsRead(chatUser, me);
      if (hasUnread) {
        emitToUser(chatUser, 'message:read', { by: me });
        socket.emit('recentChats', getRecentChats(me));
        emitToUser(chatUser, 'recentChats', getRecentChats(chatUser));
      }
    });

    socket.on('disconnect', () => {
      removeUserSocket(socket.id);
      io.emit('onlineUsers', getOnlineUsernames());
    });
  });
};
