import express from 'express';
import {
    getAllGroups,
    getGroup,
    createGroup,
    joinGroup,
    leaveGroup,
    updateGroup,
    deleteGroup,
    removeMemberFromGroup,
} from '../controllers/groupController.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/auth.js';

const router = express.Router();

// Get all groups
router.get('/', getAllGroups);

// Create group (Authenticated users - both admin and students)
router.post('/', authenticate, createGroup);

// Remove member from group (Admin only) - Must be before /:id routes
router.delete('/:groupId/members/:userId', authenticate, authorize('admin'), removeMemberFromGroup);

// Join group
router.post('/:id/join', authenticate, joinGroup);

// Leave group
router.post('/:id/leave', authenticate, leaveGroup);

// Update group (Admin or creator)
router.put('/:id', authenticate, updateGroup);

// Delete group (Admin or creator)
router.delete('/:id', authenticate, deleteGroup);

// Get single group (Must be last to avoid conflicts)
router.get('/:id', getGroup);

export default router;

