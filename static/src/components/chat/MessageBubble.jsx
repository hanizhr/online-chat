import React, { useState } from "react";

const MessageBubble = ({ message, isOwnMessage }) => {
  const msg = typeof message === "string" ? { content: message } : message;

  // یکسان‌سازی فیلدهای قدیم و جدید
  const content = msg.text || msg.content || "";
  const createdAt = msg.timestamp || msg.createdAt;
  const messageType = msg.messageType || "text";
  const mediaUrl = msg.mediaUrl || "";
  
  // برای وضعیت خوانده شدن از status جدید یا فیلدهای قبلی استفاده میکنیم
  const isRead = msg.status === "read" || msg.isRead;
  const isDelivered = msg.status === "delivered" || msg.status === "read" || msg.isDelivered;
  const isSending = msg.status === "sending";
  
  const ciphertext = msg.ciphertext || null;

  const [isExpanded, setIsExpanded] = useState(false);

  if (!msg) return null;

  const formattedTime = createdAt
    ? new Date(createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  const displayText =
    messageType === "text"
      ? ciphertext
        ? "🔒 پیام رمزنگاری شده"
        : content || ""
      : content || "";

  return (
    <div className={`flex mb-2 ${isOwnMessage ? "justify-end" : "justify-start"}`}>
      <div
        className={`
          max-w-[75%] rounded-2xl px-3 py-2 text-sm shadow-md 
          ${
            isOwnMessage
              ? "bg-blue-600/90 text-white rounded-br-sm"
              : "bg-slate-800/90 text-slate-50 rounded-bl-sm"
          }
        `}
      >
        {messageType === "image" && mediaUrl && (
          <div className="mb-1">
            <img
              src={mediaUrl}
              alt={content || "تصویر"}
              className="rounded-lg max-h-64 object-cover cursor-pointer hover:opacity-90 transition"
              onClick={() => setIsExpanded(!isExpanded)}
            />
          </div>
        )}

        {messageType === "video" && mediaUrl && (
          <div className="mb-1">
            <video src={mediaUrl} controls className="rounded-lg max-h-64 bg-black" />
          </div>
        )}

        {messageType === "audio" && mediaUrl && (
          <div className="mb-1 , w-xs">
            <audio src={mediaUrl} controls className="w-full" />
          </div>
        )}

        {messageType === "file" && mediaUrl && (
          <div className="mb-1">
            <a
              href={mediaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs underline break-all"
            >
              {content || "دانلود فایل"}
            </a>
          </div>
        )}

        {displayText && messageType === "text" && (
          <p className="whitespace-pre-line break-words text-sm">
            {displayText}
          </p>
        )}

        <div className="flex items-center justify-between mt-1 text-[0.65rem] opacity-80 gap-3">
          <span className="text-[0.65rem]">{formattedTime}</span>

          {isOwnMessage && (
            <span className="flex items-center gap-1 text-[0.6rem]">
              {isSending && (
                <span>⏳</span>
              )}
              {isDelivered && !isRead && !isSending && (
                <span className="text-white">✓✓</span>
              )}
              {isRead && !isSending && (
                <span className="text-blue-300 drop-shadow-sm font-bold">✓✓</span>
              )}
              {!isDelivered && !isRead && !isSending && (
                <span>✓</span>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
