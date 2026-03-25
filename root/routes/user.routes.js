import { Router } from 'express';
import { searchUsers, getProfile, updateProfile } from '../controllers/user.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = Router();
console.log('we are in router biches')

// مسیرهای موجود
router.get('/search', requireAuth, searchUsers);

// مسیرهای جدید پروفایل (محافظت شده با requireAuth)
router.get('/profile', requireAuth, getProfile);
router.put('/profile', requireAuth, updateProfile);

export default router;
