import React from "react";

const UserItem = ({ user, isActive = false, onClick, isOnline = false }) => {
  // پیدا کردن نام کاربری (پشتیبانی از حالت آبجکت و حالت رشته ساده)
  const username = user?.username || (typeof user === "string" ? user : "کاربر نامشخص");

  // پیدا کردن زیرنویس در صورت وجود
  const subtitle = user?.subtitle || "";

  // استخراج امن حرف اول برای آواتار
  const avatarLetter = username ? username.charAt(0).toUpperCase() : "?";

  return (
    <div
      className={`user-item ${isActive ? "active" : ""}`}
      onClick={onClick}
    >
      <div className="user-avatar">
        {avatarLetter}
        {isOnline && <div className="online-dot"></div>}
      </div>

      <div className="user-info">
        <div className="user-name">{username}</div>
        {subtitle && <div className="user-last">{subtitle}</div>}
      </div>
    </div>
  );
};

export default UserItem;
