import React, { useState, useRef } from "react";
import { uploadApi } from "../../services/api";
// تابع فشرده‌سازی عکس در سمت کلاینت
const compressImage = (file, quality = 0.7, maxWidth = 800) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
    };
  });
};

const MessageInput = ({ onSend }) => {
  const [text, setText] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

 // در فایل MessageInput.jsx
const handleSend = (e) => {
  if (e) e.preventDefault();
  
  if (text.trim()) {
    // ارسال متن به ChatArea
    onSend({
      messageType: "text", // از messageType استفاده کنید تا با ChatArea ست باشد
      content: text.trim()
    });
    
    setText(""); // خالی کردن باکس متن
    
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }
};

  const handleKeyDown = (e) => {
    // جلوگیری از خروج از صفحه هنگام Backspace
    e.stopPropagation();

    if (e.key === "Enter" && e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e) => {
    setText(e.target.value);
    
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  };

  const handleFileButtonClick = () => {
    if (!isUploading && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    try {
      let base64Data = "";

      // اگر عکس است، فشرده‌سازی کن
      if (file.type.startsWith("image/")) {
        base64Data = await compressImage(file, 0.7, 800);
      } else {
        // برای فایل‌های غیر عکس
        const reader = new FileReader();
        base64Data = await new Promise((resolve) => {
          reader.readAsDataURL(file);
          reader.onload = () => resolve(reader.result);
        });
      }

      // ارسال به بک‌اند برای ذخیره فایل
      // توجه: آدرس API آپلود خود را در صورت نیاز اینجا جایگزین کنید
      const data = await uploadApi(base64Data,file.name)
    
      const ext = file.name.split('.').pop().toLowerCase();
      let messageType = 'file'; // پیش‌فرض
      if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) messageType = 'image';
      if (['mp4', 'webm', 'ogg'].includes(ext)) messageType = 'video';
      if (['mp3', 'wav', 'ogg'].includes(ext)) messageType = 'audio';

      if (data.url) {
        // ✅ ارسال ساختار دقیق و سازگار با ChatArea بعد از آپلود موفق
        onSend({ 
          content: file.name, 
          messageType: messageType,
          mediaUrl: data.url 
        });
      } else {
        alert("خطا در دریافت لینک آپلود از سرور.");
      }

    } catch (error) {
      console.error("Error processing or uploading file:", error);
      alert("مشکلی در آپلود فایل پیش آمد. لطفا دوباره تلاش کنید.");
    } finally {
      setIsUploading(false);
      // برای امکان انتخاب مجدد همان فایل
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <form 
      dir="ltr"
      className="sticky  bottom-0 flex flex-row-reverse items-end gap-3 p-3 md:p-4 bg-slate-900/50 backdrop-blur-xl border-t border-white/5" 
      onSubmit={handleSend}
    >
      {/* دکمه ارسال متن */}
      <button 
        type="submit" 
        disabled={(!text.trim() && !isUploading)}
        className="flex items-center justify-center w-[50px] h-[50px] bg-blue-600/80 hover:bg-blue-500 text-white rounded-full backdrop-blur-md border border-blue-400/20 shadow-[0_0_15px_rgba(37,99,235,0.2)] transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
      >
        {isUploading ? (
          // Spinner هنگام آپلود
          <svg
            className="animate-spin w-6 h-6 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            ></path>
          </svg>
        ) : (
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            fill="none" 
            viewBox="0 0 24 24" 
            strokeWidth={1.5} 
            stroke="currentColor" 
            className="w-6 h-6 text-white -rotate-45 -translate-y-0.5 translate-x-0.5"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" 
            />
          </svg>
        )}
      </button>

      {/* باکس متن */}
      <textarea 
        ref={textareaRef}
        placeholder={isUploading ? "در حال آپلود فایل..." : "پیام خود را بنویسید..."} 
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        rows={1}
        disabled={isUploading}
        className=" select-text flex-1 bg-black/20 text-slate-100 placeholder-slate-400 px-5 py-3 rounded-2xl border border-white/5 focus:outline-none focus:border-blue-500/40 focus:bg-black/30 transition-all duration-300 resize-none overflow-y-auto disabled:opacity-60"
        style={{ minHeight: "50px" }}
      />

      {/* دکمه آپلود فایل/عکس */}
      <button
        type="button"
        onClick={handleFileButtonClick}
        disabled={isUploading}
        className="flex items-center justify-center w-[44px] h-[44px] bg-slate-800/80 hover:bg-slate-700 text-slate-100 rounded-full border border-white/10 shadow-[0_0_10px_rgba(15,23,42,0.5)] transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
        title="ارسال رسانه"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-5 h-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 16.5l4.5-4.5 4 4L21 7.5M14.25 7.5H21m0 0v6.75"
          />
        </svg>
      </button>

      {/* input مخفی برای انتخاب فایل */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
        className="hidden"
        onChange={handleFileChange}
      />
    </form>
  );
};

export default MessageInput;
