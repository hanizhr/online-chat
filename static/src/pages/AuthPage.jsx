import React, { useState } from "react";
import LoginForm from "../components/auth/LoginForm";
import RegisterForm from "../components/auth/RegisterForm";

const AuthPage = () => {
  const [isLoginTab, setIsLoginTab] = useState(true);

  return (
    // نگهدارنده اصلی: تمام صفحه، پس‌زمینه گرادیان مشکی-آبی، جلوگیری از اسکرول اضافی
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-950 via-slate-950 to-blue-950 overflow-hidden font-sans">
      
      {/* افکت دایره‌های متحرک پس زمینه (نورهای محو شده) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* دایره بالا چپ */}
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] animate-pulse"></div>
        {/* دایره پایین راست */}
        <div className="absolute -bottom-40 -right-40 w-[30rem] h-[30rem] bg-indigo-700/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
        {/* دایره مرکز */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px]"></div>
      </div>

      {/* کارت اصلی با افکت شیشه‌ای (Glassmorphism) */}
      <div className="relative z-10 w-full max-w-md p-8 mx-4 rounded-3xl backdrop-blur-xl bg-white/5 border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] transition-all duration-500">
        
        {/* بخش لوگو */}
        <div className="text-center mb-10">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300 tracking-tight drop-shadow-md">
            Bitgram
          </h1>
          <p className="text-slate-400 text-sm mt-3 font-medium tracking-widest uppercase">
            Fast & Simple Messenger
          </p>
        </div>

        {/* بخش تب‌ها */}
        <div className="flex p-1.5 mb-8 bg-black/40 rounded-2xl border border-white/5 backdrop-blur-sm">
          <button
            onClick={() => setIsLoginTab(true)}
            className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all duration-300 ${
              isLoginTab
                ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30 border border-blue-400/20"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            ورود
          </button>
          <button
            onClick={() => setIsLoginTab(false)}
            className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all duration-300 ${
              !isLoginTab
                ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30 border border-blue-400/20"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            ثبت‌نام
          </button>
        </div>

        {/* رندر فرم‌ها با یک افکت نرم */}
        <div className="transition-opacity duration-500 ease-in-out">
          {isLoginTab ? <LoginForm /> : <RegisterForm />}
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
