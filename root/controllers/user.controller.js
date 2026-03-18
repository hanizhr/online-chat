import { searchUsersByQuery } from '../models/user.model.js';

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
