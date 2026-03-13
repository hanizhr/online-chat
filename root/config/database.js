import fs from 'fs';
import path from 'path';

const dbFile = path.resolve('database.json');

// اگر فایل دیتابیس وجود نداشت، یک فایل خالی و استاندارد می‌سازد
if (!fs.existsSync(dbFile)) {
  fs.writeFileSync(dbFile, JSON.stringify({ users: [], messages: [] }, null, 2));
}

// تابع خواندن همگام از دیتابیس
export const readDb = () => {
  const data = fs.readFileSync(dbFile, 'utf8');
  return JSON.parse(data);
};

// تابع نوشتن همگام در دیتابیس
export const writeDb = (data) => {
  fs.writeFileSync(dbFile, JSON.stringify(data, null, 2));
};

// یک اکسپورت پیش‌فرض (default) قرار می‌دهیم تا اگر فایلی db را ایمپورت کرد خطا ندهد
export default { readDb, writeDb };

