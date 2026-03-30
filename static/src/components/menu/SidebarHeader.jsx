import { useContext, useState, useEffect } from 'react';
import { Moon, Sun, ArrowRight } from 'lucide-react';
import { AuthContext } from '../../contexts/AuthContext';
import { getUsersProfile } from '../../services/api';
export default function SidebarHeader({onmenu, menu, currentView, setCurrentView}) {
  const [isDark, setIsDark] = useState(false);
  const [showAccounts, setShowAccounts] = useState(false); // اضافه شده جهت جلوگیری از خطا
  const [user, setuser] = useState(useContext(AuthContext)['user']);
  const [profileData, setprofile] = useState('');
  const [previewImage, setPreviewImage] = useState(null);
    useEffect(() => {
        const getprofile = async () => {
            if (user) {
                const data = await getUsersProfile(user.userId);
                setprofile(data);
                // ست کردن عکس اولیه بعد از دریافت اطلاعات از سرور
                if (data && data.profilePic) {
                    setPreviewImage(data.profilePic);
                }
            }
        };
        getprofile();
    }, [user]);
  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <div className="p-4 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
      <div className="flex justify-between items-start mb-4">
        {/* عکس پروفایل */}
        <div className="w-14 h-14 rounded-full bg-blue-500 flex items-center justify-center text-white overflow-hidden text-xl font-bold">
                              {previewImage ? (
                        <img  src={previewImage} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                        <span className="uppercase">{profileData?.fn ? profileData.fn.charAt(0) : 'X'}</span>
                    )}
        </div>
        
        {/* محفظه دکمه‌های سمت چپ (تغییر تم و بازگشت) */}
        <div className="flex items-center gap-2">
          {/* دکمه تغییر تم */}
          <button onClick={toggleTheme} className="p-2 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition">
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* دکمه بازگشت */}
          <button 
            onClick={()=>{
              if(currentView === 'settings') {
                setCurrentView('menu'); // بازگشت به منوی اصلی از تنظیمات
              } else if(menu) {
                onmenu(false); // بستن کامل سایدبار
              }
            }} 
            className="p-2 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition">
            <ArrowRight size={20} />
          </button>
        </div>
      </div>

      {/* اطلاعات کاربر و دکمه باز و بسته کردن اکانت‌ها */}
      <div 
        className="flex justify-between items-center cursor-pointer select-none"
        onClick={() => setShowAccounts(!showAccounts)}
      >
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-base">{profileData.fn} {profileData.ln}</h3>
        </div>
      </div>
    </div>
  );
}
