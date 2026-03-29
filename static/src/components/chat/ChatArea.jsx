import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { SocketContext } from "../../contexts/SocketContext";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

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

// const ChatArea = ({ selectedUser, onBack }) => {
//   const { user } = useContext(AuthContext);
//   const socket = useContext(SocketContext);
//   const [messages, setMessages] = useState([]);
//   // وقتی مخاطب عوض می‌شود، تاریخچه را از سرور می‌گیریم
//   useEffect(() => {
//     if (selectedUser && socket) {
//       setMessages([]);
//       socket.emit("getHistory", { user1: user.username, user2: selectedUser });
//     }
//   }, [selectedUser, socket, user.username]);

//   useEffect(() => {
//     if (!socket) return;

//     // 🔴 آپدیت شده: پشتیبانی از تمام فیلدهای جدید و قدیمی دیتابیس
//   // در فایل ChatArea.jsx این تابع را پیدا و اصلاح کنید:
//   const normalizeDecryptedMessage = async (msg) => {
//     try {
//       const text = await decryptMessage(msg);
      
//       return {
//         id: msg.id || msg._id,
//         clientId: msg.clientId || msg.id?.toString(),
//         from: msg.fromUser || msg.from_user || msg.from,
//         to: msg.toUser || msg.to_user || msg.to,
//         text: text || msg.content || "",
//         timestamp: msg.createdAt ? new Date(msg.createdAt) : new Date(msg.time || Date.now()),
//         status: msg.status || "sent",
//         // 🔴 این دو خط به آبجکت نهایی می‌گویند که پیام عکس است
//         messageType: msg.messageType || "text",
//         mediaUrl: msg.mediaUrl || null
//       };
//     } catch (err) {
//       console.error("Decryption error:", err);
//       return {
//         id: msg.id || crypto.randomUUID(),
//         from: msg.fromUser || msg.from,
//         to: msg.toUser || msg.to,
//         text: "[خطا در رمزگشایی]",
//         timestamp: new Date(),
//         status: "failed",
//         messageType: msg.messageType || "text",
//         mediaUrl: msg.mediaUrl || null
//       };
//     }
//   };


//     const handleHistory = async (historyMessages) => {
//       const decrypted = await Promise.all(
//         historyMessages.map(normalizeDecryptedMessage)
//       );
//       setMessages(decrypted);
//     };

//     // 🔴 آپدیت شده: تشخیص گیرنده و فرستنده با ساختار جدید
//     const handlePrivateMsg = async (msg) => {
//       const sender = msg.fromUser || msg.from_user || msg.from;
//       const receiver = msg.toUser || msg.to_user || msg.to;

//       // فقط پیام‌های مربوط به چت انتخاب‌شده
//       if (sender === selectedUser || receiver === selectedUser) {
//         const normalized = await normalizeDecryptedMessage(msg);
//         setMessages((prev) => [...prev, normalized]);

//         // اگر پیام برای من است، تیک خوانده شدن را بفرست
//         if (receiver === user.username) {
//           socket.emit("messages:read", { chatUser: sender });
//         }
//       }
//     };

//     const updateMsgStatus = (data, status) => {
//       setMessages((prev) =>
//         prev.map((m) => {
//           if (m.clientId === data.clientId) {
//             return {
//               ...m,
//               status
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
// const handleSend = async (payload) => {
//   if (!socket || !selectedUser || !payload) return;

//   let textToSend = "";
//   let messageType = "text";
//   let mediaUrl = null;

//   // تشخیص نوع پیام ورودی
//   if (typeof payload === "string") {
//     textToSend = payload;
//   } else {
//     // اگر ورودی آبجکت بود (چه متن چه فایل)
//     textToSend = payload.content || payload.text || "";
//     messageType = payload.messageType || "text";
//     mediaUrl = payload.mediaUrl || null;
//   }

//   if (!textToSend && !mediaUrl) return;

//   const clientId = crypto.randomUUID();
//   const newLocalMsg = {
//     id: clientId,
//     clientId,
//     from: user.username,
//     to: selectedUser,
//     text: textToSend,
//     messageType: messageType,
//     mediaUrl: mediaUrl,
//     timestamp: new Date(),
//     status: "sending"
//   };

//   setMessages((prev) => [...prev, newLocalMsg]);

//   try {
//     const encryptedData = await encryptMessage(textToSend);

//     // ارسال به سرور - حتما فیلدهای نوع و آدرس رسانه را بفرستید
//     socket.emit("private", {
//       ...encryptedData, // شامل فیلد message
//       to: selectedUser,
//       clientId: clientId,
//       messageType: messageType,
//       mediaUrl: mediaUrl 
//     });
//   } catch (err) {
//     console.error("Send error:", err);
//   }
// };

//   if (!selectedUser) {
//     return (
//       <div className=" hidden md:flex flex-1 items-center justify-center bg-linear-to-br from-slate-950 to-blue-950/8">
//         <div className="flex flex-col items-center justify-center bg-white/5 backdrop-blur-2xl p-10 rounded-3xl border" >
//           <div className="text-6xl mb-6 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">💬</div>
//           <h2 className="text-2xl font-bold text-slate-100 mb-3 tracking-wide">به Bitgram خوش آمدید</h2>
//           <p className="text-slate-400 text-sm leading-relaxed">
//             برای شروع گفتگو، یک کاربر را از لیست انتخاب کنید یا نام او را جستجو نمایید.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="flex-1 flex flex-col bg-linear-to-br from-slate-950 via-slate-900 to-blue-950/80 h-dvh">
//       <div dir="ltr" className="flex items-center justify-between px-4 py-3 md:px-6 md:py-4 bg-slate-950/15 sticky top-0 backdrop-blur-xl border-b border-whit">
        
//         <div className="flex flex-col">
          
//           <strong className="text-blue-100 font-bold text-lg tracking-wide">{selectedUser}</strong>
//         </div>
//         <button
//           dir="rtl"
//           class="text-white  md:hidden"
//           onClick={onBack}
//           >
//           <span className="fixed bg-white w-3 h-1 rounded-l-full rotate-45 -translate-y-1"></span>
//           <span className="fixed bg-white w-5 h-1 rounded-full"></span>
//           <span className="fixed bg-white w-3 h-1 rounded-l-full -rotate-45 translate-y-1"></span>
//         </button>
//       </div>

//       <MessageList messages={messages} myUsername={user.username} />
//       <MessageInput onSend={handleSend} />
//     </div>
//   );
// };

// export default ChatArea;
// ... (توابع رمزنگاری و import ها در بالای فایل بدون تغییر باقی می‌مانند) ...

const ChatArea = ({ selectedUser, onBack }) => {
  const { user } = useContext(AuthContext);
  const socket = useContext(SocketContext);
  const [messages, setMessages] = useState([]);

  // ۱. دریافت تاریخچه بر اساس userId
  useEffect(() => {
    // بررسی وجود selectedUser.id
    if (selectedUser?.id && socket && user?.userId) {
      setMessages([]);
      // ارسال آیدی‌ها به سرور (مطمئن شوید سرور در getHistory منتظر این کلیدهاست)
      socket.emit("getHistory", { userId1: user.userId, userId2: selectedUser.id });
    }
  }, [selectedUser?.id, socket, user?.userId]);

  useEffect(() => {
    if (!socket || !selectedUser?.id) return;

    // ۲. یکسان‌سازی پیام‌های دریافتی با فیلدهای جدید (fromUserId و toUserId)
    const normalizeDecryptedMessage = async (msg) => {
      try {
        const text = await decryptMessage(msg);
        return {
          id: msg.id || msg._id,
          clientId: msg.clientId || msg.id?.toString(),
          // اولویت با فیلدهای جدید ID-محور است
          from: msg.fromUserId || msg.fromUser || msg.from,
          to: msg.toUserId || msg.toUser || msg.to,
          text: text || msg.content || "",
          timestamp: msg.createdAt ? new Date(msg.createdAt) : new Date(msg.time || Date.now()),
          status: msg.status || "sent",
          messageType: msg.messageType || "text",
          mediaUrl: msg.mediaUrl || null
        };
      } catch (err) {
        console.error("Decryption error:", err);
        return {
          id: msg.id || crypto.randomUUID(),
          from: msg.fromUserId || msg.fromUser || msg.from,
          to: msg.toUserId || msg.toUser || msg.to,
          text: "[خطا در رمزگشایی]",
          timestamp: new Date(),
          status: "failed",
          messageType: msg.messageType || "text",
          mediaUrl: msg.mediaUrl || null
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
      const sender = msg.fromUserId || msg.fromUser || msg.from;
      const receiver = msg.toUserId || msg.toUser || msg.to;

      // بررسی بر اساس آیدی کاربر انتخاب شده
      if (sender === selectedUser.id || receiver === selectedUser.id) {
        const normalized = await normalizeDecryptedMessage(msg);
        setMessages((prev) => [...prev, normalized]);

        // اگر پیام برای من است، تیک خوانده شدن را بفرست (با آیدی فرستنده)
        if (receiver === user.userId) {
          socket.emit("messages:read", { chatUserId: sender });
        }
      }
    };

    const updateMsgStatus = (data, status) => {
      setMessages((prev) =>
        prev.map((m) => {
          if (m.clientId === data.clientId) {
            return { ...m, status };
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
  }, [socket, selectedUser?.id, user?.userId]);

  const handleSend = async (payload) => {
    if (!socket || !selectedUser?.id || !payload) return;

    let textToSend = "";
    let messageType = "text";
    let mediaUrl = null;

    if (typeof payload === "string") {
      textToSend = payload;
    } else {
      textToSend = payload.content || payload.text || "";
      messageType = payload.messageType || "text";
      mediaUrl = payload.mediaUrl || null;
    }

    if (!textToSend && !mediaUrl) return;

    const clientId = crypto.randomUUID();
    const newLocalMsg = {
      id: clientId,
      clientId,
      from: user.userId, // استفاده از آیدی خودم
      to: selectedUser.id, // استفاده از آیدی مخاطب
      text: textToSend,
      messageType: messageType,
      mediaUrl: mediaUrl,
      timestamp: new Date(),
      status: "sending"
    };

    setMessages((prev) => [...prev, newLocalMsg]);

    try {
      const encryptedData = await encryptMessage(textToSend);

      socket.emit("private", {
        ...encryptedData,
        to: selectedUser.id, // کلید جدید مبتنی بر ID برای سرور
        content: textToSend,
        clientId: clientId,
        messageType: messageType,
        mediaUrl: mediaUrl 
      });
    } catch (err) {
      console.error("Send error:", err);
    }
  };

  if (!selectedUser) {
    return (
      <div className="hidden md:flex flex-1 items-center justify-center bg-linear-to-br from-slate-950 to-blue-950/8">
        <div className="flex flex-col items-center justify-center bg-white/5 backdrop-blur-2xl p-10 rounded-3xl border" >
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
    <div className="flex-1 flex flex-col bg-linear-to-br from-slate-950 via-slate-900 to-blue-950/80 h-dvh">
      <div dir="ltr" className="flex items-center justify-between px-4 py-3 md:px-6 md:py-4 bg-slate-950/15 sticky top-0 backdrop-blur-xl border-b border-white/5">
        
        <div className="flex flex-col">
          {/* نمایش نام کاربری از داخل آبجکت */}
          <strong className="text-blue-100 font-bold text-lg tracking-wide">{selectedUser.username}</strong>
        </div>
        <button
          dir="rtl"
          className="text-white md:hidden"
          onClick={onBack}
        >
          <span className="fixed bg-white w-3 h-1 rounded-l-full rotate-45 -translate-y-1"></span>
          <span className="fixed bg-white w-5 h-1 rounded-full"></span>
          <span className="fixed bg-white w-3 h-1 rounded-l-full -rotate-45 translate-y-1"></span>
        </button>
      </div>

      {/* پاس دادن آیدی کاربر فعلی به جای/علاوه بر نام کاربری برای تشخیص پیام‌های "من" */}
      <MessageList messages={messages} myUserId={user.userId} myUsername={user.username} />
      <MessageInput onSend={handleSend} />
    </div>
  );
};

export default ChatArea;
