import { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import { updateProfileApi, fetchProfileApi } from "../services/api";

const ProfilePage = () => {
  const { user, setUser, logout } = useContext(AuthContext); 
  const navigate = useNavigate();

  // استیت‌های مدیریت فرم (مقادیر اولیه را خالی می‌گذاریم تا بعدا از API بگیریم)
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    profilePic: "",
  });
  const [status, setStatus] = useState({ type: "", message: "" });
  
  // استیت برای دکمه ذخیره
  const [isLoading, setIsLoading] = useState(false);
  // استیت برای لودینگ اولیه صفحه
  const [isPageLoading, setIsPageLoading] = useState(true);

  // واکشی اطلاعات پروفایل بعد از رندر شدن کامپوننت
  useEffect(() => {
    // اگر کاربری در کانتکست وجود نداشت، او را به صفحه ورود بفرست
    if (!user) {
      navigate("/"); // یا مسیر صفحه لاگین مثلا "/login"
      return;
    }

    const getProfileData = async () => {
      try {
        const data = await fetchProfileApi();
        // پر کردن استیت با دیتای دریافتی از سرور
        setFormData({
          username: data.username || "",
          profilePic: data.profilePic || "",
        });
      } catch (error) {
        console.error("خطا در دریافت پروفایل:", error);
        // اگر ارور 401 بود یعنی توکن منقضی شده یا معتبر نیست
        if (error?.response?.status === 401 || error.status === 401) {
          logout();
          navigate("/");
        } else {
          setStatus({ type: "error", message: "خطا در دریافت اطلاعات پروفایل" });
        }
      } finally {
        setIsPageLoading(false); // پایان لودینگ اولیه
      }
    };

    getProfileData();
  }, [user, navigate, logout]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, profilePic: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!formData.username.trim()) {
      setStatus({ type: "error", message: "نام کاربری نمی‌تواند خالی باشد" });
      return;
    }

    setIsLoading(true);
    setStatus({ type: "", message: "" });

    try {
      const result = await updateProfileApi(formData.username, formData.profilePic);
      
      if (result.error) {
        setStatus({ type: "error", message: result.error });
      } else {
        setStatus({ type: "success", message: "پروفایل با موفقیت بروزرسانی شد" });
        setIsEditing(false);
        if (setUser) {
          setUser({ ...user, username: formData.username, profilePic: formData.profilePic });
        }
      }
    } catch (error) {
      setStatus({ type: "error", message: "خطا در ارتباط با سرور" });
    } finally {
      setIsLoading(false);
    }
  };

  // نمایش صفحه لودینگ تا زمانی که دیتای پروفایل گرفته شود
  if (isPageLoading) {
    return (
      <div className="flex items-center justify-center h-dvh bg-gray-950 text-white">
        در حال دریافت اطلاعات...
      </div>
    );
  }


  return (
    <div className="flex flex-col items-center justify-center h-dvh bg-linear-to-br from-gray-950 via-slate-950 to-blue-950 overflow-hidden font-sans p-4 relative">
      
      {/* دکمه بازگشت */}
      <div className="absolute top-6 right-6">
        <button
          onClick={() => navigate("/chat")}
          className="text-sm px-4 py-2 rounded-xl bg-white/5 hover:bg-blue-500/20 text-slate-300 hover:text-blue-300 border border-white/5 transition-all duration-300 flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
          بازگشت به بیتگرام
        </button>
      </div>

      {/* کارت پروفایل */}
      <div className="w-full max-w-md bg-slate-900/85 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl flex flex-col items-center">
          {console.log("this is user : ", user)}
          {console.log(formData)}
        {/* آواتار کاربر - نمایش عکس یا حرف اول نام */}
        <div className="w-28 h-28 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 border-2 border-white/10 flex items-center justify-center text-4xl text-blue-300 font-bold mb-6 shadow-inner overflow-hidden">
          {formData.profilePic ? (
            <img src={formData.profilePic} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            (formData.username.charAt(0).toUpperCase() || "U")
          )}
        </div>

        {/* پیام‌های وضعیت */}
        {status.message && (
          <div className={`w-full text-center text-sm mb-4 p-2 rounded-lg border ${status.type === 'error' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-green-500/10 text-green-400 border-green-500/20'}`}>
            {status.message}
          </div>
        )}

        {/* فرم اطلاعات */}
        <div className="w-full space-y-4 mb-8">
          <div>
            <label className="block text-slate-400 text-xs mb-1.5 px-1">نام کاربری</label>
            <input
              type="text"
              name="username"
              readOnly={!isEditing}
              value={formData.username}
              onChange={handleChange}
              className={`w-full bg-black/20 text-slate-300 px-4 py-3 rounded-xl border transition-all text-sm focus:outline-none ${isEditing ? 'border-blue-500/50 focus:border-blue-400' : 'border-white/5 cursor-default'}`}
            />
          </div>

          {isEditing && (
            <div>
              <label className="block text-slate-400 text-xs mb-1.5 px-1">انتخاب عکس پروفایل</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full bg-black/20 text-slate-300 px-4 py-2.5 rounded-xl border border-blue-500/50 focus:border-blue-400 focus:outline-none transition-all text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-500/10 file:text-blue-400 hover:file:bg-blue-500/20"
              />
            </div>
          )}

        </div>

        {/* دکمه‌های اکشن */}
        <div className="w-full flex gap-3 mb-6">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                disabled={isLoading}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white transition-all duration-300 font-medium disabled:opacity-50"
              >
                {isLoading ? "در حال ذخیره..." : "ذخیره تغییرات"}
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setFormData({ username: user?.username || "", profilePic: user?.profilePic || "" });
                  setStatus({ type: "", message: "" });
                }}
                className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5 transition-all duration-300 font-medium"
              >
                انصراف
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-blue-500/20 text-blue-400 hover:text-blue-300 border border-white/5 transition-all duration-300 font-medium"
            >
              ویرایش پروفایل
            </button>
          )}
        </div>

        {/* دکمه خروج */}
        <button
          onClick={handleLogout}
          className="w-full py-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 transition-all duration-300 font-medium flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          خروج از حساب کاربری
        </button>

      </div>
    </div>
  );
};

export default ProfilePage;
