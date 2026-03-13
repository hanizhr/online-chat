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
    <form className="chat-input" onSubmit={handleSend}>
      <input 
        type="text" 
        placeholder="پیام خود را بنویسید..." 
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit" disabled={!text.trim()}>ارسال ✈️</button>
    </form>
  );
};

export default MessageInput;

