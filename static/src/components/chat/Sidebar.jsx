import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { searchUsersApi } from "../../services/api";
import UserItem from "./UserItem";

const Sidebar = ({ recentChats, onlineUsers, selectedUser, onSelectUser }) => {
  const { user, logout } = useContext(AuthContext);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    if (!searchQuery) {
      setSearchResults([]);
      return;
    }
    const delayDebounceFn = setTimeout(async () => {
      try {
        const results = await searchUsersApi(searchQuery);
        setSearchResults(results.filter(u => u.username !== user.username));
      } catch (e) {
        console.error("Search error", e);
      }
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, user.username]);

  const displayList = searchQuery ? searchResults : recentChats;
  const isSearchMode = searchQuery.length > 0;

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <div className="logo-icon">✈️</div>
          <div className="logo-text">ChatApp</div>
        </div>
        <div className="my-name" onClick={logout} style={{cursor: 'pointer', fontSize: '0.8rem', color: 'var(--text-light)'}}>
          {user.username} (خروج)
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
          displayList.map((u) => (
            <UserItem 
              key={u.username}
              user={u} 
              isActive={selectedUser === u.username}
              isOnline={onlineUsers.includes(u.username)}
              onClick={() => {
                onSelectUser(u.username);
                setSearchQuery("");
              }}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default Sidebar;

