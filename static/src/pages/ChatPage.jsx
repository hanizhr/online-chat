import React, { useState, useEffect, useContext } from "react";
import Sidebar from "../components/chat/Sidebar";
import ChatArea from "../components/chat/ChatArea";
import Menu from "./ProfilePage";
import { SocketContext } from "../contexts/SocketContext";


const ChatPage = () => {
  const socket = useContext(SocketContext);
  const [selectedUser, setSelectedUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [recentChats, setRecentChats] = useState([]);
  const [ismenu, setismenu] = useState(false)
  useEffect(() => {
    if (!selectedUser && socket) {
      socket.emit("getRecentChats"); // یا هر اسمی که در سمت سرور گذاشتید
    }
  }, [selectedUser, socket]);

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
    
    <div className=" flex  h-dvh bg-linear-to-br from-gray-950 via-slate-950 to-blue-950 overflow-hidden font-sans ">
      {console.log("this is socket context :",socket)}
      {ismenu ? 
      <Menu 
        onmenu={setismenu}
        menu={ismenu}
      /> : 
      <Sidebar 
        recentChats={recentChats}
        onlineUsers={onlineUsers}
        selectedUser={selectedUser}
        onSelectUser={setSelectedUser}
        onmenu={setismenu}
        menu={ismenu}
      /> }
      <ChatArea 
        selectedUser={selectedUser} 
        onBack={() => setSelectedUser(null)} 
      />
    </div>
  );
};

export default ChatPage;

