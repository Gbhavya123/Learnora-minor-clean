import express from 'express';
import { getLeaderboard, getUserRank } from '../controllers/leaderboardController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

// Get leaderboard
router.get('/', getLeaderboard);

// Get user rank
router.get('/rank', authenticate, getUserRank);

export default router;

