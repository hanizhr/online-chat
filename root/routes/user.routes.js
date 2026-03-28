import { Router } from 'express';
import { searchUsers, getProfile, updateProfile, getUsersProfile } from '../controllers/user.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/search', requireAuth, searchUsers);

router.get('/profile', requireAuth, getProfile);
router.put('/profile', requireAuth, updateProfile);
router.get('/profile/:id', requireAuth, getUsersProfile )
export default router;
