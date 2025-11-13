import express from 'express';
import {
    getAllChallenges,
    getChallenge,
    createChallenge,
    joinChallenge,
    completeChallenge,
    updateChallenge,
    deleteChallenge,
} from '../controllers/challengeController.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/auth.js';

const router = express.Router();

// Get all challenges
router.get('/', getAllChallenges);

// Get single challenge
router.get('/:id', getChallenge);

// Create challenge (Admin only)
router.post('/', authenticate, authorize('admin'), createChallenge);

// Join challenge
router.post('/:id/join', authenticate, joinChallenge);

// Complete challenge
router.post('/:id/complete', authenticate, completeChallenge);

// Update challenge (Admin or creator)
router.put('/:id', authenticate, updateChallenge);

// Delete challenge (Admin or creator)
router.delete('/:id', authenticate, deleteChallenge);

export default router;

