// import React, { useContext, useEffect, useState } from "react";
// import { AuthContext } from "../../contexts/AuthContext";
// import { SocketContext } from "../../contexts/SocketContext";
// import MessageList from "./MessageList";
// import MessageInput from "./MessageInput";

// const ChatArea = ({ selectedUser, onBack }) => {
//   const { user } = useContext(AuthContext);
//   const socket = useContext(SocketContext);
//   const [messages, setMessages] = useState([]);

//   useEffect(() => {
//     if (selectedUser && socket) {
//       setMessages([]);
//       socket.emit("getHistory", {user1: user.username, user2: selectedUser});
//     }
//   }, [selectedUser, socket]);

//   useEffect(() => {
//     if (!socket) return;

//     const handleHistory = (historyMessages) => setMessages(historyMessages);

//     const handlePrivateMsg = (msg) => {
//       if (msg.from === selectedUser || msg.to === selectedUser) {
//         setMessages((prev) => [...prev, msg]);
//         if (msg.to === user.username) {
//           socket.emit("messages:read", { chatUser: msg.from });
//         }
//       }
//     };

//     const updateMsgStatus = (data, status) => {
//       setMessages((prev) =>
//         prev.map(m => {
//           if (m.clientId === data.clientId) {
//             return {
//               ...m,
//               status,
//               ...(data.messageId ? { id: data.messageId } : {})
//             };
//           }
//           return m;
//         })
//       );
//     };

//     socket.on("history", handleHistory);
//     socket.on("private", handlePrivateMsg);
//     socket.on("message:ack", (data) => updateMsgStatus(data, "sent"));
//     socket.on("message:delivered", (data) => updateMsgStatus(data, "delivered"));
//     socket.on("message:read", (data) => updateMsgStatus(data, "read"));

//     return () => {
//       socket.off("history", handleHistory);
//       socket.off("private", handlePrivateMsg);
//       socket.off("message:ack");
//       socket.off("message:delivered");
//       socket.off("message:read");
//     };
//   }, [socket, selectedUser, user.username]);

//   const handleSend = (text) => {
//     console.log("شروع ارسال");
//     const clientId = Date.now().toString(); 

//     const newMsg = {
//       clientId: clientId, 
//       id: clientId,
//       from: user.username,
//       to: selectedUser,
//       text: text,
//       timestamp: new Date(),
//       status: "sending"
//     };

//     setMessages((prev) => [...prev, newMsg]);

//     socket.emit("private", {
//       to: selectedUser,
//       message: text,
//       clientId: clientId
//     });

//     console.log("رفت سمت سوکت با clientId:", clientId);
//   };

//   // حالت انتخاب نشدن کاربر (Empty State)
//   if (!selectedUser) {
//     return (
      
//       <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-950 to-blue-950/80 h-full">
//         <div className="flex flex-col items-center justify-center bg-white/5 backdrop-blur-2xl p-10 rounded-3xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.36)] text-center max-w-sm mx-4">
//           <div className="text-6xl mb-6 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">💬</div>
//           <h2 className="text-2xl font-bold text-slate-100 mb-3 tracking-wide">به Bitgram خوش آمدید</h2>
//           <p className="text-slate-400 text-sm leading-relaxed">
//             برای شروع گفتگو، یک کاربر را از لیست انتخاب کنید یا نام او را جستجو نمایید.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   // ناحیه اصلی چت
//   return (
//     <div className="flex-1 flex flex-col bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950/80 h-full relative overflow-hidden">
      
//       {/* هدر چت */}
//       <div className="flex items-center px-4 py-3 md:px-6 md:py-4 bg-slate-900/60 backdrop-blur-xl border-b border-white/5 z-10 shadow-sm">
//         <button 
//           className="md:hidden flex items-center justify-center w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xl me-3 transition-colors" 
//           onClick={onBack}
//         >
//           🔙
//         </button>
//         <div className="flex flex-col">
//           <span className="text-xs text-slate-400">گفتگو با</span>
//           <strong className="text-blue-100 font-bold text-lg tracking-wide">{selectedUser}</strong>
//         </div>
//       </div>

//       {/* لیست پیام‌ها و ورودی */}
//       <MessageList messages={messages} myUsername={user.username} />
//       <MessageInput onSend={handleSend} />
      
//     </div>
//   );
// };

// export default ChatArea;

import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { SocketContext } from "../../contexts/SocketContext";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

// ------------------------------
// Demo crypto helpers
// توجه: این بخش برای wiring است.
// برای E2EE واقعی باید encryptedSessionKey با public key گیرنده ساخته شود.
// ------------------------------
const DEMO_SHARED_SECRET = "bitgram-demo-secret-key-32bytes!!";

async function getDemoAesKey() {
  const keyMaterial = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(DEMO_SHARED_SECRET)
  );

  return crypto.subtle.importKey(
    "raw",
    keyMaterial,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
  );
}

function bytesToBase64(bytes) {
  let binary = "";
  const arr = new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) {
    binary += String.fromCharCode(arr[i]);
  }
  return btoa(binary);
}

function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function encryptMessage(plainText) {
  const key = await getDemoAesKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(plainText)
  );

  return {
    ciphertext: bytesToBase64(encryptedBuffer),
    iv: bytesToBase64(iv),
    algorithm: "AES-GCM",
    keyId: "demo-local-key",
    encryptedSessionKey: null,
    version: 1
  };
}

async function decryptMessage(payload) {
  if (!payload?.ciphertext || !payload?.iv) {
    return "";
  }

  const key = await getDemoAesKey();

  const decryptedBuffer = await crypto.subtle.decrypt(
    {
      name: payload.algorithm || "AES-GCM",
      iv: base64ToBytes(payload.iv)
    },
    key,
    base64ToBytes(payload.ciphertext)
  );

  return decoder.decode(decryptedBuffer);
}

const ChatArea = ({ selectedUser, onBack }) => {
  const { user } = useContext(AuthContext);
  const socket = useContext(SocketContext);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (selectedUser && socket) {
      setMessages([]);
      socket.emit("getHistory", { user1: user.username, user2: selectedUser });
    }
  }, [selectedUser, socket, user.username]);

  useEffect(() => {
    if (!socket) return;

    const normalizeDecryptedMessage = async (msg) => {
      try {
        const text = await decryptMessage(msg);

        return {
          id: msg.id,
          clientId: msg.clientId || msg.client_id || msg.id?.toString(),
          from: msg.from || msg.from_user,
          to: msg.to || msg.to_user,
          text,
          timestamp: msg.time ? new Date(msg.time) : new Date(),
          status: msg.read ? "read" : msg.delivered ? "delivered" : "sent",

          ciphertext: msg.ciphertext,
          iv: msg.iv,
          algorithm: msg.algorithm,
          keyId: msg.keyId,
          encryptedSessionKey: msg.encryptedSessionKey,
          version: msg.version
        };
      } catch (err) {
        console.error("decrypt failed:", err);
        return {
          id: msg.id,
          clientId: msg.clientId || msg.client_id || msg.id?.toString(),
          from: msg.from || msg.from_user,
          to: msg.to || msg.to_user,
          text: "[پیام رمزگشایی نشد]",
          timestamp: msg.time ? new Date(msg.time) : new Date(),
          status: msg.read ? "read" : msg.delivered ? "delivered" : "sent",

          ciphertext: msg.ciphertext,
          iv: msg.iv,
          algorithm: msg.algorithm,
          keyId: msg.keyId,
          encryptedSessionKey: msg.encryptedSessionKey,
          version: msg.version
        };
      }
    };

    const handleHistory = async (historyMessages) => {
      const decrypted = await Promise.all(
        historyMessages.map(normalizeDecryptedMessage)
      );
      setMessages(decrypted);
    };

    const handlePrivateMsg = async (msg) => {
      if (msg.from === selectedUser || msg.to === selectedUser) {
        const normalized = await normalizeDecryptedMessage(msg);
        setMessages((prev) => [...prev, normalized]);

        if (msg.to === user.username) {
          socket.emit("messages:read", { chatUser: msg.from });
        }
      }
    };

    const updateMsgStatus = (data, status) => {
      setMessages((prev) =>
        prev.map((m) => {
          if (m.clientId === data.clientId) {
            return {
              ...m,
              status,
              ...(data.messageId ? { id: data.messageId } : {})
            };
          }
          return m;
        })
      );
    };

    socket.on("history", handleHistory);
    socket.on("private", handlePrivateMsg);
    socket.on("message:ack", (data) => updateMsgStatus(data, "sent"));
    socket.on("message:delivered", (data) => updateMsgStatus(data, "delivered"));
    socket.on("message:read", (data) => updateMsgStatus(data, "read"));

    return () => {
      socket.off("history", handleHistory);
      socket.off("private", handlePrivateMsg);
      socket.off("message:ack");
      socket.off("message:delivered");
      socket.off("message:read");
    };
  }, [socket, selectedUser, user.username]);

  const handleSend = async (text) => {
    console.log("شروع ارسال");
    const clientId = Date.now().toString();

    const newMsg = {
      clientId,
      id: clientId,
      from_user: user.username,
      to: selectedUser,
      text,
      timestamp: new Date(),
      status: "sending"
    };

    setMessages((prev) => [...prev, newMsg]);

    try {
      const encryptedPayload = await encryptMessage(text);

      socket.emit("private", {
        to: selectedUser,
        clientId,
        ciphertext: encryptedPayload.ciphertext,
        iv: encryptedPayload.iv,
        algorithm: encryptedPayload.algorithm,
        keyId: encryptedPayload.keyId,
        encryptedSessionKey: encryptedPayload.encryptedSessionKey,
        version: encryptedPayload.version
      });

      console.log("رفت سمت سوکت با clientId:", clientId);
    } catch (err) {
      console.error("encrypt/send failed:", err);
      setMessages((prev) =>
        prev.map((m) =>
          m.clientId === clientId
            ? { ...m, status: "failed", text: "[ارسال ناموفق]" }
            : m
        )
      );
    }
  };

  if (!selectedUser) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-950 to-blue-950/80 h-screen">
        <div className="flex flex-col items-center justify-center bg-white/5 backdrop-blur-2xl p-10 rounded-3xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.36)] text-center max-w-sm mx-4">
          <div className="text-6xl mb-6 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">💬</div>
          <h2 className="text-2xl font-bold text-slate-100 mb-3 tracking-wide">به Bitgram خوش آمدید</h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            برای شروع گفتگو، یک کاربر را از لیست انتخاب کنید یا نام او را جستجو نمایید.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950/80 h-screen relative overflow-hidden">
      <div className="flex items-center px-4 py-3 md:px-6 md:py-4 bg-slate-900/60 backdrop-blur-xl border-b border-white/5 z-10 shadow-sm">
        <button
          className="md:hidden flex items-center justify-center w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xl me-3 transition-colors"
          onClick={onBack}
        >
          🔙
        </button>
        <div className="flex flex-col">
          <span className="text-xs text-slate-400">گفتگو با</span>
          <strong className="text-blue-100 font-bold text-lg tracking-wide">{selectedUser}</strong>
        </div>
      </div>

      <MessageList messages={messages} myUsername={user.username} />
      <MessageInput onSend={handleSend} />
    </div>
  );
};

export default ChatArea;
