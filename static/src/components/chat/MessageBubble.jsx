import React from "react";

const MessageBubble = ({ msg, isMe }) => {
  // تشخیص وضعیت تیک پیام‌ها
  let statusIcon = "🕒"; // حالت پیش‌فرض (در حال ارسال)
  if (msg.status === "sent") statusIcon = "✓";
  if (msg.status === "delivered") statusIcon = "✓✓";
  if (msg.status === "read") statusIcon = <span style={{ color: "#4facfe" }}>✓✓</span>;

  return (
    <div className={`message ${isMe ? "me" : "them"}`}>
      <div className={`bubble ${isMe ? "bubble-me" : "bubble-them"}`}>
        {msg.text}
        <div className="msg-time">
          {new Date(msg.timestamp).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })}
          {isMe && <span className="msg-status" style={{ marginLeft: "4px" }}>{statusIcon}</span>}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;

