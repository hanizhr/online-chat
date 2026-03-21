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
  // وقتی مخاطب عوض می‌شود، تاریخچه را از سرور می‌گیریم
  useEffect(() => {
    if (selectedUser && socket) {
      setMessages([]);
      socket.emit("getHistory", { user1: user.username, user2: selectedUser });
    }
  }, [selectedUser, socket, user.username]);

  useEffect(() => {
    if (!socket) return;

    // 🔴 آپدیت شده: پشتیبانی از تمام فیلدهای جدید و قدیمی دیتابیس
    const normalizeDecryptedMessage = async (msg) => {
      try {
        const text = await decryptMessage(msg);

        // استخراج فرستنده و گیرنده
        const from = msg.fromUser || msg.from_user || msg.from;
        const to = msg.toUser || msg.to_user || msg.to;

        // استخراج وضعیت پیام
        const status = msg.status || 
          (msg.isRead || msg.read ? "read" : msg.isDelivered || msg.delivered ? "delivered" : "sent");

        // استخراج زمان پیام
        const timestamp = msg.createdAt 
          ? new Date(msg.createdAt) 
          : msg.time 
          ? new Date(msg.time) 
          : new Date();

        return {
          id: msg.id || msg._id,
          clientId: msg.clientId || msg.client_id || msg.id?.toString(),
          from,
          to,
          text: text || msg.content || "", // در صورتی که رمزنگاری اعمال نشده باشد از content استفاده میکند
          timestamp,
          status,
          ciphertext: msg.ciphertext,
          iv: msg.iv,
          algorithm: msg.algorithm,
          keyId: msg.keyId,
          encryptedSessionKey: msg.encryptedSessionKey,
          encryptionVersion: msg.encryptionVersion || msg.version || 1
        };
      } catch (err) {
        console.error("decrypt/normalize failed:", err);
        // در صورت خطا، حداقل یک ساختار fallback برمی‌گردانیم
        return {
          id: msg.id || msg._id,
          clientId: msg.clientId || msg.client_id || msg.id?.toString(),
          from: msg.fromUser || msg.from_user || msg.from,
          to: msg.toUser || msg.to_user || msg.to,
          text: "[خطا در رمزگشایی]",
          timestamp: msg.createdAt ? new Date(msg.createdAt) : msg.time ? new Date(msg.time) : new Date(),
          status: "failed"
        };
      }
    };

    const handleHistory = async (historyMessages) => {
      const decrypted = await Promise.all(
        historyMessages.map(normalizeDecryptedMessage)
      );
      setMessages(decrypted);
    };

    // 🔴 آپدیت شده: تشخیص گیرنده و فرستنده با ساختار جدید
    const handlePrivateMsg = async (msg) => {
      const sender = msg.fromUser || msg.from_user || msg.from;
      const receiver = msg.toUser || msg.to_user || msg.to;

      // فقط پیام‌های مربوط به چت انتخاب‌شده
      if (sender === selectedUser || receiver === selectedUser) {
        const normalized = await normalizeDecryptedMessage(msg);
        setMessages((prev) => [...prev, normalized]);

        // اگر پیام برای من است، تیک خوانده شدن را بفرست
        if (receiver === user.username) {
          socket.emit("messages:read", { chatUser: sender });
        }
      }
    };

    const updateMsgStatus = (data, status) => {
      setMessages((prev) =>
        prev.map((m) => {
          if (m.clientId === data.clientId) {
            return {
              ...m,
              status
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

  // const handleSend = async (text) => {
  //   if (!socket || !selectedUser) return;

  //   const clientId = crypto.randomUUID();
  //   const newMsg = {
  //     id: clientId,
  //     clientId,
  //     from: user.username,
  //     to: selectedUser,
  //     text,
  //     timestamp: new Date(),
  //     status: "sending"
  //   };

  //   setMessages((prev) => [...prev, newMsg]);

  //   try {
  //     const encryptedPayload = await encryptMessage(text);

  //     socket.emit("private", {
  //       ...encryptedPayload,
  //       to: selectedUser,
  //       clientId
  //     });

  //     console.log("رفت سمت سوکت با clientId:", clientId);
  //   } catch (err) {
  //     console.error("encrypt/send failed:", err);
  //     setMessages((prev) =>
  //       prev.map((m) =>
  //         m.clientId === clientId
  //           ? { ...m, status: "failed", text: "[ارسال ناموفق]" }
  //           : m
  //       )
  //     );
  //   }
  // };

    const handleSend = async (messageData) => {
    if (!socket || !selectedUser) return;

    // استخراج اطلاعات پیام (پشتیبانی از آبجکت جدید و همچنین رشته‌های متنی قدیمی در صورت نیاز)
    const content = typeof messageData === 'object' ? messageData.content : messageData;
    const messageType = typeof messageData === 'object' ? messageData.messageType : "text";
    const mediaUrl = typeof messageData === 'object' ? messageData.mediaUrl : null;

    const clientId = crypto.randomUUID();
    
    // آپدیت State محلی برای نمایش فوری در صفحه
    const newMsg = {
      id: clientId,
      clientId,
      from: user.username,
      to: selectedUser,
      text: content, // برای عکس، نام فایل در اینجا قرار می‌گیرد
      messageType,   // "text" یا "image"
      mediaUrl,      // لینک فایل رمزنگاری شده در سرور (اگر عکس باشد)
      timestamp: new Date(),
      status: "sending"
    };

    setMessages((prev) => [...prev, newMsg]);

    try {
      // رمزنگاری محتوای متنی (یا نام فایل)
      const encryptedPayload = await encryptMessage(content);

      // ارسال داده‌ها به سوکت
      socket.emit("private", {
        ...encryptedPayload,
        to: selectedUser,
        clientId,
        messageType, // ارسال نوع پیام به بک‌اند
        mediaUrl     // ارسال لینک فایل به بک‌اند
      });

      console.log("رفت سمت سوکت با clientId:", clientId, "و نوع:", messageType);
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
      <div className=" hidden md:flex flex-1 items-center justify-center bg-linear-to-br from-slate-950 to-blue-950/8">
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
      <div dir="ltr" className="flex items-center justify-between px-4 py-3 md:px-6 md:py-4 bg-slate-950/15 sticky top-0 backdrop-blur-xl border-b border-whit">
        
        <div className="flex flex-col">
          
          <strong className="text-blue-100 font-bold text-lg tracking-wide">{selectedUser}</strong>
        </div>
        <button
          dir="rtl"
          class="text-white  md:hidden"
          onClick={onBack}
          >
          <span className="fixed bg-white w-3 h-1 rounded-l-full rotate-45 -translate-y-1"></span>
          <span className="fixed bg-white w-5 h-1 rounded-full"></span>
          <span className="fixed bg-white w-3 h-1 rounded-l-full -rotate-45 translate-y-1"></span>
        </button>
      </div>

      <MessageList messages={messages} myUsername={user.username} />
      <MessageInput onSend={handleSend} />
    </div>
  );
};

export default ChatArea;
