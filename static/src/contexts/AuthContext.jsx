import React, { createContext, useState, useEffect } from "react";
import { fetchMe, loginApi, registerApi, logoutApi } from "../services/api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const userData = await fetchMe();
        setUser({username: userData.username });
      } catch (err) {
        setUser(null);
        console.log("در AUTHCONTEXT بگرد")
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = async (username, password) => {
    const data = await loginApi(username, password);
    setUser({ username });
    return data;
  };

  const register = async (username, password) => {
    const data = await registerApi(username, password);
    setUser({ username });
    return data;
  };

  const logout = async () => {
    await logoutApi();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

