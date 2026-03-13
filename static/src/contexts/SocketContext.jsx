import React, { createContext, useEffect, useState, useContext } from "react";
import { io } from "socket.io-client";
import { AuthContext } from "./AuthContext";

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);
  const url = 'http://localhost:3000'

  useEffect(() => {
    if (user) {
      const newSocket = io(url,{
        withCredentials: true,
        autoConnect: true
      }); 
      setSocket(newSocket);

      newSocket.on("connect", () => {
        const usernameToSend = user.username || user;
        newSocket.emit("login", {username: usernameToSend});
        console.log("به سرور وصل شد")
      });

      return () => newSocket.disconnect();
    }
  }, [user]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};

