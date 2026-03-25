import { searchUsersByQuery, getUserById, updateUser } from '../models/user.model.js';


// ✅ کلمه async به تابع اضافه شد
export const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim() === '') {
      return res.json([]);
    }

    // ✅ فقط نام کاربری (رشته) را استخراج می‌کنیم، نه کل آبجکت را
    const currentUsername = req.session.user?.username || '';
    
    // ✅ کلمه await اضافه شد و فقط currentUsername پاس داده شد
    const users = await searchUsersByQuery(q.trim(), currentUsername);
    
    res.json(users);
  } catch (error) {
    console.error("Search Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};


export const getProfile = async (req, res) => {
  try {
    // خواندن نام کاربری از سشن به جای id
    const currentUsername = req.session.user.username; 
    
    const user = await searchUsers(currentUsername);
    
    if (!user) {
      return res.status(404).json({ error: "کاربر یافت نشد" });
    }
    
    res.json(user);
  } catch (error) {
    console.error("Get Profile Error:", error);
    res.status(500).json({ error: "خطای سرور" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const currentUsername = req.session.user.username;
    const { username, profilePic } = req.body;

    if (!username) {
      return res.status(400).json({ error: "نام کاربری نمی‌تواند خالی باشد" });
    }

    const updatedUser = await updateUserProfile(currentUsername, username, profilePic);
    
    // آپدیت کردن اطلاعات سشن با مقادیر جدید
    req.session.user.username = updatedUser.username;
    req.session.user.profilePic = updatedUser.profilePic;

    res.json(updatedUser);
  } catch (error) {
    console.error("Update Profile Error:", error);
    // مدیریت خطای تکراری بودن نام کاربری جدید
    if (error.message.includes("UNIQUE") || error.message.includes("constraint failed")) {
      return res.status(400).json({ error: "این نام کاربری قبلا استفاده شده است" });
    }
    res.status(500).json({ error: "خطای سرور" });
  }
};