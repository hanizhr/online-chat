import { Router } from 'express';
import { searchUsers } from '../controllers/user.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = Router();
console.log('اومدم تو روتر')
// این مسیر با میان‌افزار requireAuth محافظت شده است
router.get('/search', requireAuth, searchUsers);

export default router;

