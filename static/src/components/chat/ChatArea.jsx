import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { SocketContext } from "../../contexts/SocketContext";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

const ChatArea = ({ selectedUser, onBack }) => {
  const { user } = useContext(AuthContext);
  const socket = useContext(SocketContext);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (selectedUser && socket) {
      setMessages([]);
      socket.emit("getHistory", {user1: user.username, user2: selectedUser});
    }
  }, [selectedUser, socket]);

  useEffect(() => {
    if (!socket) return;

    const handleHistory = (historyMessages) => setMessages(historyMessages);

    const handlePrivateMsg = (msg) => {
      if (msg.from === selectedUser || msg.to === selectedUser) {
        setMessages((prev) => [...prev, msg]);
        if (msg.to === user.username) {
          socket.emit("messages:read", { chatUser: msg.from });
        }
      }
    };

    // اصلاح مهم در نحوه پیدا کردن پیام برای تیک زدن
    const updateMsgStatus = (data, status) => {
      setMessages((prev) =>
        prev.map(m => {
          // بک‌اند شناسه موقت ما را با نام clientId برمی‌گرداند
          if (m.clientId === data.clientId) {
            return {
              ...m,
              status,
              // اگر تیک اول باشد، سرور آیدی واقعی دیتابیس (messageId) را هم می‌دهد
              ...(data.messageId ? { id: data.messageId } : {})
            };
          }
          return m;
        })
      );
    };

    socket.on("history", handleHistory);
    socket.on("private", handlePrivateMsg);

    // گوش دادن به تیک‌ها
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

  // اصلاح مهم در نحوه ارسال مقادیر به سرور
  const handleSend = (text) => {
    console.log("شروع ارسال");
    const clientId = Date.now().toString(); // تغییر نام به clientId

    const newMsg = {
      clientId: clientId, // شناسه موقت را برای پیدا کردن در زمان تیک زدن ذخیره می‌کنیم
      id: clientId,
      from: user.username,
      to: selectedUser,
      text: text,
      timestamp: new Date(),
      status: "sending"
    };

    setMessages((prev) => [...prev, newMsg]);

    // کلیدها باید دقیقاً message و clientId باشند تا سرور بفهمد
    socket.emit("private", {
      to: selectedUser,
      message: text,
      clientId: clientId
    });

    console.log("رفت سمت سوکت با clientId:", clientId);
  };

  if (!selectedUser) {
    return (
      <div className="chat-area">
        <div className="empty-state">
          <div className="empty-icon">💬</div>
          <div className="empty-title">به Bitgram خوش آمدید</div>
          <div className="empty-sub">برای شروع گفتگو، یک کاربر را انتخاب کنید یا جستجو کنید.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-area">
      <div className="chat-wrapper">
        <div className="topbar">
          <button className="back-btn" onClick={onBack}>🔙</button>
          <div className="chat-title">
            گفتگو با <strong>{selectedUser}</strong>
          </div>
        </div>
        <MessageList messages={messages} myUsername={user.username} />
        <MessageInput onSend={handleSend} />
      </div>
    </div>
  );
};

export default ChatArea;
