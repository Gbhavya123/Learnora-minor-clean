import express from 'express';
import {
    getAllResources,
    getResource,
    createResource,
    toggleLikeResource,
    updateResource,
    deleteResource,
} from '../controllers/resourceController.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/auth.js';
import upload from '../middlewares/upload.js';

const router = express.Router();

// Get all resources
router.get('/', getAllResources);

// Get single resource
router.get('/:id', getResource);

// Create resource (Authenticated users - both admin and students)
// Supports both URL and file upload
router.post('/', authenticate, upload.single('file'), createResource);

// Like/Unlike resource
router.post('/:id/like', authenticate, toggleLikeResource);

// Update resource (Admin or creator)
router.put('/:id', authenticate, updateResource);

// Delete resource (Admin or creator)
router.delete('/:id', authenticate, deleteResource);

export default router;

