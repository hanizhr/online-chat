import { searchUsersByQuery } from '../models/user.model.js';

export const searchUsers = (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim() === '') {
      return res.json([]);
    }

    const currentUser = req.session.user;
    const users = searchUsersByQuery(q.trim(), currentUser);
    
    res.json(users);
  } catch (error) {
    console.error("Search Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

