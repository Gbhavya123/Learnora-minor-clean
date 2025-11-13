import Resource from '../models/Resource.js';

// Get all resources
export const getAllResources = async (req, res) => {
    try {
        const { search, type, domain, difficulty } = req.query;
        const query = {};

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } },
            ];
        }

        if (type) {
            query.type = type;
        }

        if (domain) {
            query.domain = { $regex: domain, $options: 'i' };
        }

        if (difficulty) {
            query.difficulty = difficulty;
        }

        const resources = await Resource.find(query)
            .populate('createdBy', 'name email picture')
            .populate('likes', 'name email')
            .sort({ likeCount: -1, views: -1, createdAt: -1 });

        res.status(200).json({ resources, count: resources.length });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching resources', error: error.message });
    }
};

// Get single resource
export const getResource = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id)
            .populate('createdBy', 'name email picture')
            .populate('likes', 'name email picture');

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }

        // Increment views
        resource.views += 1;
        await resource.save();

        res.status(200).json({ resource });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching resource', error: error.message });
    }
};

// Create resource (Supports both URL and file upload)
export const createResource = async (req, res) => {
    try {
        const { title, description, url, type, domain, difficulty, tags } = req.body;

        if (!title || !description || !type || !domain) {
            return res.status(400).json({
                message: 'Title, description, type, and domain are required',
            });
        }

        // Determine resource URL - either from file upload or provided URL
        let resourceUrl = url;
        if (req.file) {
            // File was uploaded, use the file path
            resourceUrl = `/uploads/${req.file.filename}`;
        }

        if (!resourceUrl) {
            return res.status(400).json({
                message: 'Either a URL or file must be provided',
            });
        }

        // Parse tags if it's a string
        let tagsArray = [];
        if (tags) {
            if (typeof tags === 'string') {
                try {
                    tagsArray = JSON.parse(tags);
                } catch {
                    // If not JSON, treat as comma-separated
                    tagsArray = tags.split(',').map(t => t.trim()).filter(t => t.length > 0);
                }
            } else if (Array.isArray(tags)) {
                tagsArray = tags;
            }
        }

        // Parse groups if provided (array of ids or comma separated string)
        let groupsArray = [];
        if (req.body.groups) {
            if (typeof req.body.groups === 'string') {
                try {
                    groupsArray = JSON.parse(req.body.groups);
                } catch {
                    groupsArray = req.body.groups.split(',').map(g => g.trim()).filter(Boolean);
                }
            } else if (Array.isArray(req.body.groups)) {
                groupsArray = req.body.groups;
            }
        }

        const resource = await Resource.create({
            title,
            description,
            url: resourceUrl,
            type,
            domain,
            difficulty: difficulty || 'All Levels',
            createdBy: req.user._id,
            tags: tagsArray,
            groups: groupsArray,
            isFileUpload: !!req.file,
            fileName: req.file?.originalname,
        });

        const populatedResource = await Resource.findById(resource._id)
            .populate('createdBy', 'name email picture')
            .populate('groups', 'name domain');

        res.status(201).json({
            message: 'Resource created successfully',
            resource: populatedResource,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error creating resource', error: error.message });
    }
};

// Like/Unlike resource
export const toggleLikeResource = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }

        const userId = req.user._id;
        const isLiked = resource.likes.includes(userId);

        if (isLiked) {
            resource.likes = resource.likes.filter(
                (likeId) => likeId.toString() !== userId.toString()
            );
        } else {
            resource.likes.push(userId);
        }

        await resource.save();

        res.status(200).json({
            message: isLiked ? 'Resource unliked' : 'Resource liked',
            isLiked: !isLiked,
            likeCount: resource.likeCount,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error toggling like', error: error.message });
    }
};

// Update resource (Admin or creator only)
export const updateResource = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }

        // Check if user is admin or creator
        if (req.user.role !== 'admin' && resource.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: 'You do not have permission to update this resource',
            });
        }

        const { title, description, url, type, domain, difficulty, tags, isFeatured, groups } = req.body;

        if (title) resource.title = title;
        if (description) resource.description = description;
        if (url) resource.url = url;
        if (type) resource.type = type;
        if (domain) resource.domain = domain;
        if (difficulty) resource.difficulty = difficulty;
        if (tags) resource.tags = tags;
        if (groups) resource.groups = groups;
        if (isFeatured !== undefined) resource.isFeatured = isFeatured;

        await resource.save();

        const populatedResource = await Resource.findById(resource._id)
            .populate('createdBy', 'name email picture');

        res.status(200).json({
            message: 'Resource updated successfully',
            resource: populatedResource,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating resource', error: error.message });
    }
};

// Delete resource (Admin or creator only)
export const deleteResource = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }

        // Check if user is admin or creator
        if (req.user.role !== 'admin' && resource.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: 'You do not have permission to delete this resource',
            });
        }

        await Resource.findByIdAndDelete(req.params.id);

        res.status(200).json({ message: 'Resource deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting resource', error: error.message });
    }
};

