import express from 'express';
import { getNotifications, markAsRead, markAllRead } from '../controllers/notificationController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

// List notifications for authenticated user
router.get('/', authenticate, getNotifications);

// Mark single notification as read
router.put('/:id/read', authenticate, markAsRead);

// Mark all as read
router.put('/mark-all-read', authenticate, markAllRead);

export default router;
