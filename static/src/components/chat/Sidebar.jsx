import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { searchUsersApi } from "../../services/api";
import { useNavigate } from "react-router-dom";
import UserItem from "./UserItem";

const Sidebar = ({
  recentChats = [],
  onlineUsers = [],
  selectedUser,
  onSelectUser,
}) => {
  const { user } = useContext(AuthContext); 
  const navigate = useNavigate(); // تعریف navigate
  console.log("this is the selected user :",selectedUser)
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const currentUsername = user?.username || "";

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      try {
        const results = await searchUsersApi(searchQuery);
        const safeResults = Array.isArray(results) ? results : [];
        setSearchResults(
          safeResults.filter(
            (u) => u?.username && u.username !== currentUsername
          )
        );
      } catch (e) {
        console.error("Search error", e);
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, currentUsername]);

  const safeRecentChats = Array.isArray(recentChats) ? recentChats : [];
  const safeOnlineUsers = Array.isArray(onlineUsers) ? onlineUsers : [];
  console.log("chats : ",safeRecentChats)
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

        {/* دکمه پروفایل به جای خروج */}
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
            کاربری یافت نشد
          </div>
        ) : (
          displayList.map((u, index) => {
            const uName = u?.username || u?.contact || (typeof u === "string" ? u : null);
            if (!uName) return null;
            const uniqueKey = `${uName}-${index}`;
            // console.log(u)
            return (
              <UserItem
                key={uniqueKey}
                user={u}
                isActive={selectedUser === uName}
                isOnline={safeOnlineUsers.includes(uName)}
                onClick={() => {
                  onSelectUser?.(uName);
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
