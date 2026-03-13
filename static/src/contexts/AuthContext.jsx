import React, { createContext, useState, useEffect } from "react";
import { fetchMe, loginApi, registerApi, logoutApi } from "../services/api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetchMe();
        
        // بک‌اند شما دیتا را داخل کلید "user" برمی‌گرداند، نه "username"
        // بررسی می‌کنیم که حتما response.user مقدار داشته باشد (null نباشد)
        if (response && response.user) {
          setUser({ username: response.user });
        } else {
          setUser(null); // سشن نامعتبر است یا کاربر لاگین نیست
        }
      } catch (err) {
        setUser(null);
        console.log("خطا در بررسی وضعیت کاربر (AUTHCONTEXT):", err);
      } finally {
        // در هر صورت (چه موفق چه خطا)، لودینگ باید تمام شود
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

  // بسیار مهم: تا زمانی که وضعیت لاگین بودن کاربر از سمت سرور برنگشته است،
  // اپلیکیشن را رندر نکنید تا کاربر اشتباهاً به صفحه لاگین پرتاب نشود.
  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>در حال بررسی وضعیت کاربری...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
