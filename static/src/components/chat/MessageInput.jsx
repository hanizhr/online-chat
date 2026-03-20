import React, { useState, useRef } from "react";

const MessageInput = ({ onSend }) => {
  const [text, setText] = useState("");
  const textareaRef = useRef(null);

  const handleSend = (e) => {
    if (e) e.preventDefault();
    
    if (text.trim()) {
      onSend(text.trim());
      setText("");
      
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e) => {
    // 🔴 اضافه شدن این خط برای جلوگیری از خروج از صفحه هنگام زدن Backspace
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

  return (
    <form 
      className=" sticky bottom-0 flex flex-row-reverse items-end gap-3 p-3 md:p-4 bg-slate-900/50 backdrop-blur-xl border-t border-white/5" 
      onSubmit={handleSend}
    >
      <textarea 
        ref={textareaRef}
        placeholder="پیام خود را بنویسید..." 
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        rows={1}
        className="flex-1 bg-black/20 text-slate-100 placeholder-slate-400 px-5 py-3 rounded-2xl border border-white/5 focus:outline-none focus:border-blue-500/40 focus:bg-black/30 transition-all duration-300 resize-none overflow-y-auto"
        style={{ minHeight: "50px" }}
      />
<button 
  type="submit" 
  disabled={!text.trim()}
  // تغییرات: جایگزینی px-3 با w-12.5 برای ساختن دایره کامل
  className="flex items-center justify-center w-[50px] h-[50px] bg-blue-600/80 hover:bg-blue-500 text-white rounded-full backdrop-blur-md border border-blue-400/20 shadow-[0_0_15px_rgba(37,99,235,0.2)] transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
>
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    fill="none" 
    viewBox="0 0 24 24" 
    strokeWidth={1.5} 
    stroke="currentColor" 
    // تغییرات: اضافه کردن کمی جابجایی (translate) برای اصلاح خطای دید بعد از چرخش
    className="w-6 h-6 text-white -rotate-45 -translate-y-0.5 translate-x-0.5"
  >
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" 
    />
  </svg>
</button>

    </form>
  );
};

export default MessageInput;
