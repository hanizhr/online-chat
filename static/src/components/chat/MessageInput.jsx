import React, { useState } from "react";

const MessageInput = ({ onSend }) => {
  const [text, setText] = useState("");

  const handleSend = (e) => {
    e.preventDefault();
    if (text.trim()) {
      onSend(text.trim());
      setText("");
    }
  };

  return (
    <form 
      className="flex items-center gap-3 p-3 md:p-4 bg-slate-900/50 backdrop-blur-xl border-t border-white/5" 
      onSubmit={handleSend}
    >
      <input 
        type="text" 
        placeholder="پیام خود را بنویسید..." 
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="flex-1 bg-black/20 text-slate-100 placeholder-slate-400 px-5 py-3 rounded-2xl border border-white/5 focus:outline-none focus:border-blue-500/40 focus:bg-black/30 transition-all duration-300"
      />
      <button 
        type="submit" 
        disabled={!text.trim()}
        className="flex items-center justify-center bg-blue-600/80 hover:bg-blue-500 text-white px-5 py-3 rounded-2xl backdrop-blur-md border border-blue-400/20 shadow-[0_0_15px_rgba(37,99,235,0.2)] transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
      >
        <span>ارسال</span>
        <span className="ms-2">✈️</span>
      </button>
    </form>
  );
};

export default MessageInput;
