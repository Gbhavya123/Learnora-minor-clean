import express from 'express';
import { getAIRecommendedResources } from '../controllers/aiController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

// Get AI-powered resource recommendations for a group
router.get('/groups/:groupId/resources', authenticate, getAIRecommendedResources);

export default router;

