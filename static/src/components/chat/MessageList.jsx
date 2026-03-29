import React from "react";
import MessageBubble from "./MessageBubble";

const MessageList = ({ messages, myUserId }) => {
  return (
    <div dir="ltr" className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
      {messages && messages.length > 0 ? (
        messages.map((msg) => {
          // استخراج آیدی فرستنده (پشتیبانی از فرمت‌های قدیم و جدید)
          const senderId = msg.from || msg.fromUserId || msg.fromUser;
          
          return (
            <MessageBubble
              key={msg.id || msg.clientId || Math.random().toString()}
              message={msg}
              isOwnMessage={senderId === myUserId}
            />
          )
        })
      ) : (
        <div className="flex items-center justify-center h-full text-sm text-slate-500">
          هنوز پیامی ارسال نشده است
        </div>
      )}
    </div>
  );
};

export default MessageList;
