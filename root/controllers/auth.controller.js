import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken'; 
import { registerUser, getUserByUsername } from '../models/user.model.js';

const JWT_SECRET = process.env.JWT_SECRET_KEY; 

export const register = async (req, res) => {
  try {
    const { username, password,fn,ln  } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    const existingUser = await getUserByUsername(username);
    if (existingUser) {
      return res.status(400).json({ error: "Username already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await registerUser(username, hashedPassword,fn,ln);
    const payload = { 
        id: user.id, 
        username: user.username 
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' }); // انقضا: ۷ روز


    res.json({ 
        ok: true, 
        user: {
          id: user.id,          // اضافه شدن آیدی
          username: username    // قرار گرفتن داخل آبجکت user
        },
        token: token 
    });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ error: "Internal server error1" });
  }
};

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const user = await getUserByUsername(username);

    if (!user) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const payload = { 
        id: user.id, 
        username: user.username 
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' }); // انقضا: ۷ روز


    res.json({ 
      ok: true, 
      user: {
        id: user.id,         
        username: user.username 
      },
      token: token 
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const logout = (req, res) => {
    res.json({ ok: true, message: "Logged out successfully. Please remove token from client." });
};

export const getMe = (req, res) => {

  res.json({ 
    user:{
      username: req.user ? req.user.username : null,
      id: req.user ? req.user.id : null
    }
   });
};
