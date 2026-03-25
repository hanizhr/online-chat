// 

import React from "react";

const MessageBubble = ({ msg, isMe }) => {
  return (
    <div
      className={`flex ${isMe ? "justify-end" : "justify-start"} mb-2`}
    >
      <div
        className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm md:text-base ${
          isMe
            ? "bg-blue-600 text-white rounded-br-sm"
            : "bg-slate-800 text-slate-100 rounded-bl-sm"
        } shadow-lg shadow-black/20 border border-white/10`}
      >
        {/* نام فرستنده */}
        <div className="text-xs text-slate-300 mb-1">
          {msg.from}
        </div>
        
        {/* محتوای پیام (عکس یا متن) */}
        <div className="whitespace-pre-wrap break-all mt-1 select-text" dir="auto">
          {msg.mediaUrl ? (
            <div className="flex flex-col gap-2">
              
              {/* 1. نمایش تصویر (دقیقاً با استایل‌های قبلی شما) */}
              {msg.messageType === "image" && (
                <img 
                  src={msg.mediaUrl} 
                  alt="attachment" 
                  className="max-w-full h-auto max-h-64 rounded-lg object-cover cursor-pointer hover:opacity-90 transition-opacity border border-white/10"
                  onClick={() => window.open(msg.mediaUrl, '_blank')}
                  title="برای بزرگنمایی کلیک کنید"
                />
              )}

              {/* 2. نمایش ویدیو (با استایل هماهنگ با تصویر) */}
              {msg.messageType === "video" && (
                <video 
                  src={msg.mediaUrl} 
                  controls 
                  className="max-w-full h-auto max-h-64 rounded-lg border border-white/10"
                />
              )}

              {/* 3. نمایش صوت */}
              {msg.messageType === "audio" && (
                <audio 
                  src={msg.mediaUrl} 
                  controls 
                  className="max-w-full"
                />
              )}

              {/* 4. نمایش فایل‌های عمومی (مثل PDF, ZIP و...) با یک دکمه دانلود هماهنگ با تم */}
              {msg.messageType === "file" && (
                <a 
                  href={msg.mediaUrl} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-flex items-center gap-2 px-4 py-3 bg-white/10 rounded-lg hover:bg-white/20 transition-colors border border-white/10 w-fit text-sm"
                  download
                >
                  📄 دانلود فایل
                </a>
              )}

              {/* اگر متنی همراه فایل/عکس بود، زیر آن نمایش داده می‌شود (کد قبلی شما) */}
              {msg.text && (
                <span className="select-text text-xs opacity-80">{msg.text}</span>
              )}
            </div>
          ) : (
            /* در صورتی که فایلی وجود نداشت، فقط متن پیام رندر می‌شود */
            msg.text
          )}
        </div>

        
        {/* زمان پیام */}
        <div className="flex justify-end items-center gap-1 mt-1">
          <span className="text-[10px] text-slate-400">
            {msg.time || (msg.timestamp && new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))}
          </span>
          {/* نمایش وضعیت ارسال (اختیاری - بر اساس کدهای قبلی شما) */}
          {isMe && msg.status === "sending" && (
            <svg className="w-3 h-3 text-slate-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
