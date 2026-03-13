import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { searchUsersApi } from "../../services/api";
import UserItem from "./UserItem";

const Sidebar = ({
  recentChats = [],
  onlineUsers = [],
  selectedUser,
  onSelectUser,
}) => {
  const { user, logout } = useContext(AuthContext);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  // استخراج امن نام کاربر فعلی از کانتکست
  const currentUsername = user?.username || "";

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      try {
        const results = await searchUsersApi(searchQuery);

        // اطمینان از آرایه بودن نتایج جستجو برای جلوگیری از خطای .filter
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

  // اطمینان از آرایه بودن تمام لیست‌های دریافتی از پراپ‌ها
  const safeRecentChats = Array.isArray(recentChats) ? recentChats : [];
  const safeOnlineUsers = Array.isArray(onlineUsers) ? onlineUsers : [];

  const displayList = searchQuery ? searchResults : safeRecentChats;
  const isSearchMode = searchQuery.length > 0;

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <div className="logo-icon">✈️</div>
          <div className="logo-text">ChatApp</div>
        </div>

        <div
          className="my-name"
          onClick={logout}
          style={{
            cursor: "pointer",
            fontSize: "0.8rem",
            color: "var(--text-light)",
          }}
        >
          {currentUsername || "در حال دریافت..."} (خروج)
        </div>
      </div>

      <div className="search-box">
        <input
          type="text"
          placeholder="جستجوی کاربران..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="section-label">
        {isSearchMode ? "نتایج جستجو" : "چت‌های اخیر"}
      </div>

      <div id="users">
        {displayList.length === 0 ? (
          <div className="no-users">کاربری یافت نشد</div>
        ) : (
          displayList.map((u, index) => {
            // استخراج نام کاربری چه به صورت آبجکت باشد و چه به صورت رشته
            const uName = u?.username || (typeof u === "string" ? u : null);

            // اگر آیتم فاقد نام معتبر است، از رندر آن صرف‌نظر کن
            if (!uName) return null;

            // تولید کلید یکتا برای رفع Warning ری‌اکت
            const uniqueKey = `${uName}-${index}`;

            return (
              <UserItem
                key={uniqueKey}
                user={u}
                isActive={selectedUser === uName}
                isOnline={safeOnlineUsers.includes(uName)}
                onClick={() => {
                  // فراخوانی امن تابع انتخاب کاربر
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
