import express from 'express';
import { getPlatformStats } from '../controllers/statsController.js';

const router = express.Router();

// Get platform statistics (public endpoint)
router.get('/', getPlatformStats);

export default router;


