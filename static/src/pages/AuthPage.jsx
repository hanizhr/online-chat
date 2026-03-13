import React, { useState, useEffect } from "react";
import LoginForm from "../components/auth/LoginForm";
import RegisterForm from "../components/auth/RegisterForm";
import "../assets/login.css";

const AuthPage = () => {
  const [isLoginTab, setIsLoginTab] = useState(true);

  // افکت دایره‌های متحرک پس زمینه
  return (
    <>
      <div className="bg-circles">
        <div className="circle c1"></div>
        <div className="circle c2"></div>
        <div className="circle c3"></div>
      </div>
      <div className="card slideUp">
        <div className="logo">
          <div className="logo-icon">✈️</div>
          <div className="logo-text">Bitgram</div>
          <div className="logo-sub">Fast & Simple Messenger</div>
        </div>

        <div className="tabs">
          <button className={`tab ${isLoginTab ? "active" : ""}`} onClick={() => setIsLoginTab(true)}>ورود</button>
          <button className={`tab ${!isLoginTab ? "active" : ""}`} onClick={() => setIsLoginTab(false)}>ثبت‌نام</button>
        </div>

        {isLoginTab ? <LoginForm /> : <RegisterForm />}
      </div>
    </>
  );
};

export default AuthPage;

