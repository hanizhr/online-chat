import React, { useState, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const LoginForm = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password);
      navigate("/chat");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    // تخصیص dir="rtl" برای اطمینان از چیدمان صحیح آیکون‌ها و متن‌های فارسی
    <form className="flex flex-col gap-4 mt-2 animate-in fade-in duration-500" onSubmit={handleSubmit} dir="rtl">
      
      {/* گروه ورودی نام کاربری */}
      <div className="relative group">
        <span className="absolute top-1/2 -translate-y-1/2 right-4 text-slate-400 text-lg transition-colors duration-300 group-focus-within:text-blue-400 pointer-events-none">
          👤
        </span>
        <input 
          type="text" 
          placeholder="نام کاربری" 
          value={username} 
          onChange={(e) => setUsername(e.target.value)} 
          required 
          className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-4 pr-12 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-white/10 focus:border-blue-400/30 transition-all duration-300 backdrop-blur-sm shadow-inner"
        />
      </div>

      {/* گروه ورودی رمز عبور */}
      <div className="relative group">
        <span className="absolute top-1/2 -translate-y-1/2 right-4 text-slate-400 text-lg transition-colors duration-300 group-focus-within:text-blue-400 pointer-events-none">
          🔒
        </span>
        <input 
          type="password" 
          placeholder="رمز عبور" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          required 
          className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-4 pr-12 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-white/10 focus:border-blue-400/30 transition-all duration-300 backdrop-blur-sm shadow-inner"
        />
      </div>

      {/* نمایش پیام خطا با افکت محو و لرزش ملایم */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl text-center animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.1)]">
          {error}
        </div>
      )}

      {/* دکمه ارسال با افکت گرادیان و لودینگ */}
      <button 
        type="submit" 
        disabled={loading}
        className="mt-2 w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold rounded-xl py-3.5 transition-all duration-300 shadow-lg shadow-blue-500/25 disabled:opacity-70 disabled:shadow-none disabled:cursor-not-allowed active:scale-[0.98] flex items-center justify-center overflow-hidden"
      >
        {loading ? (
          <span className="flex items-center gap-2">
            {/* آیکون چرخشی لودینگ SVG */}
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            لطفاً صبر کنید...
          </span>
        ) : (
          "ورود به حساب"
        )}
      </button>
    </form>
  );
};

export default LoginForm;
