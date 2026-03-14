import React from "react";

const MessageBubble = ({ msg, isMe }) => {
  // تشخیص وضعیت تیک پیام‌ها
  let statusIcon = "🕒"; 
  if (msg.status === "sent") statusIcon = "✓";
  if (msg.status === "delivered") statusIcon = "✓✓";
  if (msg.status === "read") statusIcon = <span className="text-blue-400">✓✓</span>;

  return (
    <div className={`flex w-full mb-4 ${!isMe ? "justify-end" : "justify-start"}`}>
      <div 
        className={`relative max-w-[85%] md:max-w-[70%] px-4 py-2.5 backdrop-blur-md border shadow-lg flex flex-col gap-1 
          ${isMe 
            ? "bg-blue-600/20 border-blue-500/20 text-blue-50 rounded-2xl rounded-tr-sm" 
            : "bg-slate-800/40 border-slate-600/30 text-slate-100 rounded-2xl rounded-tl-sm"
          }`}
      >
        <div className="text-sm md:text-base leading-relaxed break-words">
          {msg.text}
        </div>
        <div className={`flex items-center text-[10px] select-none ${isMe ? "justify-end text-blue-300/70" : "justify-start text-slate-400"}`}>
          <span>
            {new Date(msg.timestamp).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })}
          </span>
          {isMe && <span className="ms-1.5 inline-flex items-center justify-center">{statusIcon}</span>}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
