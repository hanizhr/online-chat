import jwt from 'jsonwebtoken';

import { searchUsersByQuery, getUserById, updateUser } from '../models/user.model.js';


const JWT_SECRET = process.env.JWT_SECRET_KEY ;

export const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim() === '') {
      return res.json([]);
    }


    const currentUsername = req.user?.username || '';
    
    const users = await searchUsersByQuery(q.trim(), currentUsername);
    
    res.json(users);
  } catch (error) {
    console.error("Search Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};


export const getProfile = async (req, res) => {
  try {

    const currentUserId = req.user.id; 
    

    const user = await getUserById(currentUserId);
    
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

    const currentUsername = req.user.username;

    const currentUserId = req.user.id; 
    
    const { username,fn,ln, profilePic } = req.body;

    if (!username) {
      return res.status(400).json({ error: "نام کاربری نمی‌تواند خالی باشد" });
    }
    if (!fn) {
      return res.status(400).json({ error: "نام نمی‌تواند خالی باشد" });
    }
    if (!ln) {
      return res.status(400).json({ error: "نام خانوادگی نمی‌تواند خالی باشد" });
    }
    

    const updatedUser = await updateUser(currentUserId, username,fn,ln, profilePic);

    
    const payload = { 
      id: updatedUser.id, 
      username: updatedUser.username 
    };
    const newToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      user: updatedUser,
      token: newToken
    });

  } catch (error) {
    console.error("Update Profile Error:", error);
    if (error.message && (error.message.includes("UNIQUE") || error.message.includes("constraint failed"))) {
      return res.status(400).json({ error: "این نام کاربری قبلا استفاده شده است" });
    }
    res.status(500).json({ error: "خطای سرور" });
  }
};

export const getUsersProfile = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || id.trim() === '') {
      return res.status(400).json({ error: "شناسه کاربر نامعتبر است" });
    }
    
    const user = await getUserById(id.trim());
    
    if (!user) {
      return res.status(404).json({ error: "کاربر یافت نشد" });
    }
    
    return res.status(200).json(user);
    
  } catch (error) {
    return res.status(500).json({ error: "خطای سمت سرور" });
  }
}