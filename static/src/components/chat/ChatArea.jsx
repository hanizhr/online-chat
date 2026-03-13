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

    const updateMsgStatus = (data, status) => {
      setMessages((prev) =>
        prev.map(m => {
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

  const handleSend = (text) => {
    console.log("شروع ارسال");
    const clientId = Date.now().toString(); 

    const newMsg = {
      clientId: clientId, 
      id: clientId,
      from: user.username,
      to: selectedUser,
      text: text,
      timestamp: new Date(),
      status: "sending"
    };

    setMessages((prev) => [...prev, newMsg]);

    socket.emit("private", {
      to: selectedUser,
      message: text,
      clientId: clientId
    });

    console.log("رفت سمت سوکت با clientId:", clientId);
  };

  // حالت انتخاب نشدن کاربر (Empty State)
  if (!selectedUser) {
    return (
      
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-950 to-blue-950/80 h-full">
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

  // ناحیه اصلی چت
  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950/80 h-full relative overflow-hidden">
      
      {/* هدر چت */}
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

      {/* لیست پیام‌ها و ورودی */}
      <MessageList messages={messages} myUsername={user.username} />
      <MessageInput onSend={handleSend} />
      
    </div>
  );
};

export default ChatArea;
