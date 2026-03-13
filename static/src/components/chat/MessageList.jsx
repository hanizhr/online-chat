import React, { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";

const MessageList = ({ messages, myUsername }) => {
  console.log(messages)
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="chatbox">
      {messages.map((msg) => (
        <MessageBubble key={msg.id} msg={msg} isMe={msg.from_user === myUsername} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;

