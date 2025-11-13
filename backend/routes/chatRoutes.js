import express from 'express';
import { getGroupMessages, getPrivateMessages } from '../controllers/chatController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

// Get messages for a group
router.get('/groups/:groupId/messages', authenticate, getGroupMessages);

// Get private messages between authenticated user and another user
router.get('/private/:userId/messages', authenticate, getPrivateMessages);

export default router;

