import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { searchUsersApi } from "../../services/api";
import { useNavigate } from "react-router-dom";
import UserItem from "./UserItem";

const Sidebar = ({
  recentChats = [],
  onlineUsers = [],
  selectedUser, // اکنون انتظار می‌رود یک آبجکت باشد: { id, username }
  onSelectUser,
}) => {
  const { user } = useContext(AuthContext); 
  const navigate = useNavigate();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const currentUsername = user?.username || "";
  const currentUserId = user?.userId; // اضافه شدن آیدی کاربر فعلی

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      try {
        const results = await searchUsersApi(searchQuery);
        const safeResults = Array.isArray(results) ? results : [];
        // فیلتر کردن نتایج بر اساس ID به جای نام کاربری
        setSearchResults(
          safeResults.filter(
            (u) => u?.id && u.id !== currentUserId
          )
        );
      } catch (e) {
        console.error("Search error", e);
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, currentUserId]);

  const safeRecentChats = Array.isArray(recentChats) ? recentChats : [];
  // فرض بر این است که سرور آرایه‌ای از ID کاربران آنلاین را می‌فرستد
  const safeOnlineUsers = Array.isArray(onlineUsers) ? onlineUsers : []; 
  
  const displayList = searchQuery ? searchResults : safeRecentChats;
  const isSearchMode = searchQuery.length > 0;

  return (
    <div className={`w-full md:w-80 h-full flex-col bg-slate-900/85 backdrop-blur-2xl border-e border-white/10 shrink-0 ${selectedUser ? "hidden md:flex" : "flex"}`}>
      
      {/* هدر سایدبار */}
      <div className="flex items-center justify-between p-5 border-b border-white/5 bg-white/5">
        <div className="flex items-center gap-2">
          <div className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-blue-200 tracking-wide">
            Bitgram
          </div>
        </div>

        {/* دکمه پروفایل */}
        <button
          onClick={() => navigate('/profile')}
          className="text-xs px-3 py-1.5 rounded-lg bg-white/5 hover:bg-blue-500/20 text-slate-300 hover:text-blue-300 border border-white/5 transition-all duration-300 flex items-center gap-2"
        >
          <span>{currentUsername || "کاربر"}</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </button>
      </div>

      {/* جستجو */}
      <div className="p-4">
        <div className="relative">
          <input
            type="text"
            placeholder="جستجوی کاربران..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-black/20 text-slate-200 placeholder-slate-500 px-4 py-2.5 rounded-xl border border-white/5 focus:outline-none focus:border-blue-500/50 focus:bg-black/30 focus:ring-1 focus:ring-blue-500/50 transition-all text-sm"
          />
        </div>
      </div>

      {/* عنوان لیست */}
      <div className="px-5 pb-2 text-xs font-semibold text-slate-400/80">
        {isSearchMode ? "نتایج جستجو" : "چت‌های اخیر"}
      </div>

      {/* لیست کاربران */}
      <div className="flex-1 overflow-y-auto pb-4 custom-scrollbar">
        {displayList.length === 0 ? (
          <div className="flex items-center justify-center h-20 text-slate-500 text-sm">
            {searchQuery ? "کاربری یافت نشد" : "گفتگوی فعالی ندارید."}
          </div>
        ) : (
          displayList.map((u, index) => {
            // اولویت با contactId است که از getRecentChats می‌آید، در غیر این صورت id (برای نتایج جستجو)
            const chatUserId = u?.contactId || u?.id; 
            const chatUsername = u?.contactUsername || u?.username;
            
            if (!chatUserId || !chatUsername) return null;
            
            const uniqueKey = `${chatUserId}-${index}`;
            const userObj = { id: chatUserId, username: chatUsername };

            return (
              <UserItem
                key={uniqueKey}
                user={userObj}
                // بررسی می‌کنیم کاربر انتخاب شده همین آیدی را دارد یا خیر
                isActive={selectedUser?.id === chatUserId}
                // onlineUsers حالا آرایه‌ای از IDها است
                isOnline={safeOnlineUsers.includes(chatUserId) || safeOnlineUsers.some(ou => ou.id === chatUserId)}
                onClick={() => {
                  onSelectUser?.(userObj);
                  setSearchQuery("");
                }}
              />
            );
          })
        )}
      </div>
    </div>
  );
};

export default Sidebar;
