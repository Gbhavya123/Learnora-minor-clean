import express from 'express';
import {
    getUserProfile,
    updateUserProfile,
    getUserStats,
} from '../controllers/userController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

// Get user profile
router.get('/:id', authenticate, getUserProfile);

// Update user profile
router.put('/profile', authenticate, updateUserProfile);

// Get user stats
router.get('/stats/me', authenticate, getUserStats);

export default router;

