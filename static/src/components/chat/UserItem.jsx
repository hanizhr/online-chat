import React from "react";

const UserItem = ({ user, isActive, onClick, isOnline }) => {
  return (
    <div className={`user-item ${isActive ? "active" : ""}`} onClick={onClick}>
      <div className="user-avatar">
        {user.username.charAt(0).toUpperCase()}
        {isOnline && <div className="online-dot"></div>}
      </div>
      <div className="user-info">
        <div className="user-name">{user.username}</div>
        {user.subtitle && <div className="user-last">{user.subtitle}</div>}
      </div>
    </div>
  );
};

export default UserItem;

