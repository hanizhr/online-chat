import { client } from '../config/database.js';
import crypto from 'crypto';

export const registerUser = async (username, password,fn,ln, profilePic = '') => {
  const id = crypto.randomUUID();
  
  // برای جلوگیری از خطای undefined در LibSQL، حتماً مطمئن می‌شویم متغیرها undefined نیستند
  const safeProfilePic = profilePic || '';

  await client.execute({
    sql: "INSERT INTO users (id, username, password,fn,ln,profilePic) VALUES (?, ?, ?, ?, ?, ?)",
    args: [id, username, password,fn,ln,safeProfilePic]
  });
  console.log(id, username, password,fn,ln,safeProfilePic)
  return { id, username, profilePic: safeProfilePic };
};

export const getUserByUsername = async (username) => {
  if (!username) return null;

  const result = await client.execute({
    sql: "SELECT * FROM users WHERE username = ?",
    args: [username]
  });
  
  return result.rows[0] || null;
};

export const searchUsersByQuery = async (query, currentUser) => {
  if (!query) return [];

  const result = await client.execute({
    sql: "SELECT id, username, profilePic FROM users WHERE username LIKE ? AND username != ?",
    // استفاده از % برای جستجوی LIKE در SQL
    args: [`%${query}%`, currentUser || '']
  });
  
  return result.rows;
};

// دریافت اطلاعات کاربر (بدون پسورد) برای نمایش در پروفایل
export const getUserById = async (id) => {
  if (!id) return null;

  const result = await client.execute({
    sql: "SELECT * FROM users WHERE id = ?",
    args: [id]
  });
  
  return result.rows[0] || null;
};

// آپدیت مشخصات کاربر
export const updateUser = async (id, newUsername,fn,ln, newProfilePic) => {
  const safeProfilePic = newProfilePic || '';
  
  await client.execute({
    sql: "UPDATE users SET username = ? , fn = ? , ln = ? , profilePic = ? WHERE id = ?",
    args: [newUsername,fn,ln, safeProfilePic, id]
  });
  return { 
    id: id, 
    username: newUsername, 
  };
};


// دریافت اطلاعات کامل کاربر با نام کاربری
export const getUserProfile = async (username) => {
  if (!username) return null;

  const result = await client.execute({
    sql: "SELECT * FROM users WHERE username = ?",
    args: [username]
  });
  
  return result.rows[0] || null;
};

// آپدیت کردن پروفایل کاربر بر اساس نام کاربری فعلی
export const updateUserProfile = async (currentUsername, newUsername, newProfilePic) => {
  await client.execute({
    sql: "UPDATE users SET username = ?, profilePic = ? WHERE username = ?",
    args: [newUsername, newProfilePic || '', currentUsername]
  });
  
  return { username: newUsername, profilePic: newProfilePic };
};
