import { readDb, writeDb } from '../config/database.js';

export const createUser = (username, hashedPassword) => {
  const db = readDb();
  const newUser = {
    id: Date.now().toString(), // ساخت یک آیدی یکتا
    username: username,
    password: hashedPassword
  };
  
  db.users.push(newUser);
  writeDb(db);
  
  // خروجی را شبیه به خروجی better-sqlite3 برمی‌گردانیم تا کنترلر شما خطا ندهد
  return { lastInsertRowid: newUser.id };
};

export const getUserByUsername = (username) => {
  const db = readDb();
  // کاربر را بر اساس نام کاربری پیدا می‌کند
  const user = db.users.find(u => u.username === username);
  return user || undefined;
};

export const searchUsersByQuery = (query, currentUser) => {
  const db = readDb();
  // جستجوی کاربران مشابه با کوئری، به جز خود کاربر فعلی
  return db.users
    .filter(u => u.username.includes(query) && u.username !== currentUser)
    .map(u => ({ id: u.id, username: u.username }))
    .slice(0, 20); // محدود کردن به ۲۰ نتیجه مثل کد قبلی شما
};

