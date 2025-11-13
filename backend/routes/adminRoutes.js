import express from 'express';
import {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    toggleUserStatus,
    getAdminStats,
    getAllGroups,
    getAllChallenges,
    createChallenge,
    getAllResources,
    updateGroup,
    deleteGroup,
    updateChallenge,
    deleteChallenge,
    updateResource,
    deleteResource,
} from '../controllers/adminController.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/auth.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

// Get admin dashboard statistics
router.get('/stats', getAdminStats);

// User management
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.post('/users/:id/toggle-status', toggleUserStatus);

// Group management
router.get('/groups', getAllGroups);
router.put('/groups/:id', updateGroup);
router.delete('/groups/:id', deleteGroup);

// Challenge management
router.get('/challenges', getAllChallenges);
router.post('/challenges', createChallenge);
router.put('/challenges/:id', updateChallenge);
router.delete('/challenges/:id', deleteChallenge);

// Resource management
router.get('/resources', getAllResources);
router.put('/resources/:id', updateResource);
router.delete('/resources/:id', deleteResource);

export default router;


