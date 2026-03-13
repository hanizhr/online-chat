import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { SocketContext } from "../../contexts/SocketContext";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

const ChatArea = ({ selectedUser, onBack }) => {
  const { user } = useContext(AuthContext);
  const socket = useContext(SocketContext);
  const [messages, setMessages] = useState([]);

  // گرفتن تاریخچه پیام‌ها هنگام انتخاب کاربر جدید
  useEffect(() => {
    if (selectedUser && socket) {
      setMessages([]);
      socket.emit("history", { with: selectedUser });
    }
  }, [selectedUser, socket]);

  // مدیریت رویدادهای سوکت مرتبط با پیام‌ها
  useEffect(() => {
    if (!socket) return;

    const handleHistory = (historyMessages) => setMessages(historyMessages);
    
    const handlePrivateMsg = (msg) => {
      // اگر پیام به چت باز شده مربوط است
      if (msg.from === selectedUser || msg.to === selectedUser) {
        setMessages((prev) => [...prev, msg]);
        if (msg.to === user.username) {
          socket.emit("read", { messageId: msg.id, from: msg.from });
        }
      }
    };

    const updateMsgStatus = (data, status) => {
      setMessages((prev) => prev.map(m => m.id === data.messageId ? { ...m, status } : m));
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

  const handleSend = (text) => {
  console.log("شروع ارسال")
    const msgId = Date.now().toString(); // شناسه موقت
    const newMsg = { id: msgId, from: user.username, to: selectedUser, text, timestamp: new Date(), status: "sending" };
    setMessages((prev) => [...prev, newMsg]);
    socket.emit("private", { to: selectedUser, text, id: msgId });
    console.log("رفت سمت سوکت")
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

