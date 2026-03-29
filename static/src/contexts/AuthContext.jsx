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
        if (response && response.user) {
          setUser({ 
            username: response.user.username,
            userId: response.user.id
          });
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

  // const login = async (username, password) => {
  //   const data = await loginApi(username, password);
  //   setUser({ username });
  //   return data;
  // };

  // const register = async (username, password) => {
  //   const data = await registerApi(username, password);
  //   setUser({ username, userId: data.user.id });
  //   return data;
  // };

  const login = async (username, password) => {
  const data = await loginApi(username, password);
    // دریافت و ذخیره آیدی کاربر در زمان لاگین
  if (data && data.user) {
      setUser({
        username: data.user.username,
        userId: data.user.id, 
      });
  }
  return data;
  };

  const register = async (username, password) => {
    const data = await registerApi(username, password);
    // دریافت و ذخیره آیدی کاربر در زمان ثبت‌نام
    if (data && data.user) {
      setUser({
        username: data.user.username,
        userId: data.user.id, 
      });
    } else {
      setUser(null);
    }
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
