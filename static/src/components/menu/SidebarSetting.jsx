import { useState, useContext, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom"; // ایمپورت کردن هوک useNavigate
import { AuthContext } from "../../contexts/AuthContext";
import { getUsersProfile, updateProfileApi } from "../../services/api";

export default function SidebarSetting() {
    const [user, setuser] = useState(useContext(AuthContext)['user']);
    const logout = useContext(AuthContext)['logout'];
    const navigate = useNavigate(); // تعریف کردن navigate

    const [profileData, setprofile] = useState('');
    // وضعیت‌های جدید برای آپلود عکس
    const [showUploadBox, setShowUploadBox] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);
    const [name, setname] = useState('');
    const [lastname, setlastname] = useState('');
    const [username, setusername] = useState('');
    const inputRef = useRef(null);
    
    // State برای مدیریت نمایش پیغام موفقیت
    const [notification, setNotification] = useState({ show: false, message: '' });

    useEffect(() => {
        const getprofile = async () => {
            if (user) {
                const data = await getUsersProfile(user.userId);
                setprofile(data);
                if (data) {
                    setPreviewImage(data.profilePic || null);
                    setname(data.fn || '');
                    setlastname(data.ln || '');
                    setusername(data.username || '');
                }
            }
        };
        getprofile();
    }, [user]);

    const changeName = (e) => { setname(e.target.value); };
    const changeLastName = (e) => { setlastname(e.target.value); };
    const changeuserName = (e) => { setusername(e.target.value); };

    // --- توابع هندل کردن درگ و دراپ ---
    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = (file) => {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewImage(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate("/");
    };

    const saveprofile = async () => {
        const res = await updateProfileApi(username, name, lastname, previewImage);
        
        // فرض می‌کنیم پاسخ موفقیت‌آمیز، status 200 دارد
        if (res) {
            setNotification({ show: true, message: 'تغییرات با موفقیت ذخیره شد!' });
            // مخفی کردن پیغام بعد از 3 ثانیه
            setTimeout(() => {
                setNotification({ show: false, message: '' });
            }, 3000);
        } else {
            // (اختیاری) می‌توانید برای خطا هم پیغامی در نظر بگیرید
            console.error("خطا در ذخیره سازی:", res);
        }
    };

    return (
        <div className=" no-scrollbar flex-1 overflow-y-auto p-5 flex flex-col gap-6 scrollbar-hide">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">ویرایش پروفایل</h2>

            {/* بخش تغییر عکس پروفایل ... */}
            <div className="flex flex-col items-center gap-3">
                <div className="w-24 h-24 rounded-full bg-blue-500 flex items-center justify-center text-white text-3xl font-bold shadow-md overflow-hidden border-2 border-transparent">
                    {previewImage ? (
                        <img src={previewImage} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                        <span className="uppercase">{profileData?.fn ? profileData.fn.charAt(0) : 'X'}</span>
                    )}
                </div>
                <button onClick={() => setShowUploadBox(!showUploadBox)} className="text-sm font-medium text-blue-500 hover:text-blue-600 transition">
                    {showUploadBox ? 'بستن کادر آپلود' : 'تغییر عکس پروفایل'}
                </button>
                <div className={`w-full overflow-hidden transition-all duration-500 ease-in-out ${showUploadBox ? 'max-h-48 opacity-100 mt-2' : 'max-h-0 opacity-0 m-0'}`}>
                    <div onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop} onClick={() => inputRef.current?.click()} className={`w-full p-4 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors ${dragActive ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : "border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700/50"}`}>
                        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleChange} />
                        <svg className={`w-8 h-8 mb-2 ${dragActive ? 'text-blue-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center leading-relaxed"><span className="text-blue-500 font-medium">کلیک کنید</span><br />یا عکس خود را اینجا رها کنید</p>
                    </div>
                </div>
            </div>

            {/* فیلدهای ویرایش مشخصات */}
            <div className="flex flex-col gap-4">
                <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-300">نام</label>
                    <input value={name} onChange={changeName} type="text" placeholder="نام خود را وارد کنید" className="w-full mt-1.5 p-2.5 bg-gray-50 border border-gray-200 rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition" />
                </div>
                <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-300">نام خانوادگی</label>
                    <input value={lastname} onChange={changeLastName} type="text" placeholder="نام خانوادگی خود را وارد کنید" className="w-full mt-1.5 p-2.5 bg-gray-50 border border-gray-200 rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition" />
                </div>
                <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-300">نام کاربری</label>
                    <div className="relative mt-1.5">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">@</span>
                        <input value={username} onChange={changeuserName} type="text" placeholder="username" className="w-full pl-8 p-2.5 bg-gray-50 border border-gray-200 rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-left" dir="ltr" />
                    </div>
                </div>
            </div>

            {/* المان نمایش پیغام موفقیت */}
            <div className={`transition-all duration-300 ease-in-out overflow-hidden ${
                notification.show ? 'max-h-20 opacity-100' : 'max-h-0 opacity-0'
            }`}>
                <div className="p-3 mb-2 text-sm text-green-800 rounded-lg bg-green-100 dark:bg-gray-800 dark:text-green-400 border border-green-300 dark:border-green-800" role="alert">
                    <span className="font-medium">{notification.message}</span>
                </div>
            </div>

            {/* دکمه ذخیره */}
            <button onClick={saveprofile} className="w-full bg-blue-500 text-white py-2.5 rounded-lg hover:bg-blue-600 font-medium transition shadow-md">
                ذخیره تغییرات
            </button>
            <button onClick={handleLogout} className="w-full bg-red-500 text-white py-2.5 rounded-lg hover:bg-red-600 font-medium transition shadow-md">
                خروج از حساب کاربری
            </button>
        </div>
    )
}
