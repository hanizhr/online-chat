import React, { useState, useEffect, useContext } from "react";
import Sidebar from "../components/chat/Sidebar";
import ChatArea from "../components/chat/ChatArea";
import { SocketContext } from "../contexts/SocketContext";
import "../assets/style.css";

const ChatPage = () => {
  const socket = useContext(SocketContext);
  const [selectedUser, setSelectedUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [recentChats, setRecentChats] = useState([]);

  useEffect(() => {
    if (!socket) return;

    socket.on("onlineUsers", (users) => setOnlineUsers(users));
    socket.on("recentChats", (chats) => setRecentChats(chats));

    return () => {
      socket.off("onlineUsers");
      socket.off("recentChats");
    };
  }, [socket]);

  return (
    <div className="app chat-app">
      <Sidebar 
        recentChats={recentChats}
        onlineUsers={onlineUsers}
        selectedUser={selectedUser}
        onSelectUser={setSelectedUser}
      />
      <ChatArea 
        selectedUser={selectedUser} 
        onBack={() => setSelectedUser(null)} 
      />
    </div>
  );
};

export default ChatPage;

