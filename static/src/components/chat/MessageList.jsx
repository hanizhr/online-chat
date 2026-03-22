import React, { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";

const MessageList = ({ messages, myUsername }) => {
  console.log(messages)
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div dir="ltr" className="flex-1 no-scrollbar overflow-y-auto p-4 md:p-6 space-y-2 scroll-smooth">
      {messages.map((msg) => (
        <MessageBubble key={msg.id} msg={msg} isMe={
            msg.from === myUsername || 
            msg.from_user === myUsername || 
            msg.fromUser === myUsername
          } />
      ))}
      <div ref={bottomRef} className="h-1" />
    </div>
  );
};

export default MessageList;
