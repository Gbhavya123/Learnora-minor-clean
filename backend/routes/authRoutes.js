import express from 'express';
import { googleAuth, getCurrentUser, logout } from '../controllers/authController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

// Google OAuth
router.post('/google', googleAuth);

// Get current user
router.get('/me', authenticate, getCurrentUser);

// Logout
router.post('/logout', authenticate, logout);

export default router;

