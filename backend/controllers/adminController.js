import User from '../models/User.js';
import Group from '../models/Group.js';
import Challenge from '../models/Challenge.js';
import Resource from '../models/Resource.js';

// Get all users (Admin only)
export const getAllUsers = async (req, res) => {
    try {
        const { search, role, limit } = req.query;
        const query = {};

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
            ];
        }

        if (role) {
            query.role = role;
        }

        let userQuery = User.find(query)
            .select('-__v')
            .sort({ createdAt: -1 });

        if (limit) {
            const parsedLimit = parseInt(limit, 10);
            if (!Number.isNaN(parsedLimit) && parsedLimit > 0) {
                userQuery = userQuery.limit(parsedLimit);
            }
        }

        const users = await userQuery;

        res.status(200).json({
            users,
            count: users.length,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching users', error: error.message });
    }
};

// Get user by ID (Admin only)
export const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-__v')
            .populate('groups', 'name description domain')
            .populate('completedChallenges.challenge', 'title xp difficulty');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({ user });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user', error: error.message });
    }
};

// Update user (Admin only)
export const updateUser = async (req, res) => {
    try {
        const { name, email, role, xp, level, streak, country, domain, isActive } = req.body;
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (name) user.name = name;
        if (email) user.email = email;
        if (role) user.role = role;
        if (xp !== undefined) user.xp = xp;
        if (level !== undefined) user.level = level;
        if (streak !== undefined) user.streak = streak;
        if (country !== undefined) user.country = country;
        if (domain !== undefined) user.domain = domain;
        if (isActive !== undefined) user.isActive = isActive;

        await user.save();

        res.status(200).json({
            message: 'User updated successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                xp: user.xp,
                level: user.level,
                streak: user.streak,
                country: user.country,
                domain: user.domain,
                isActive: user.isActive,
            },
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating user', error: error.message });
    }
};

// Delete user (Admin only)
export const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Remove user from all groups
        await Group.updateMany(
            { members: user._id },
            { $pull: { members: user._id } }
        );

        // Delete user
        await User.findByIdAndDelete(req.params.id);

        res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting user', error: error.message });
    }
};

// Activate/Deactivate user (Admin only)
export const toggleUserStatus = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.isActive = !user.isActive;
        await user.save();

        res.status(200).json({
            message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                isActive: user.isActive,
            },
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating user status', error: error.message });
    }
};

// Get admin dashboard statistics
export const getAdminStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalStudents = await User.countDocuments({ role: 'student' });
        const totalAdmins = await User.countDocuments({ role: 'admin' });
        const activeUsers = await User.countDocuments({ isActive: { $ne: false } });
        const totalGroups = await Group.countDocuments();
        const totalChallenges = await Challenge.countDocuments();
        const totalResources = await Resource.countDocuments();
        const totalXP = await User.aggregate([
            { $group: { _id: null, total: { $sum: '$xp' } } },
        ]);

        res.status(200).json({
            stats: {
                totalUsers,
                totalStudents,
                totalAdmins,
                activeUsers,
                totalGroups,
                totalChallenges,
                totalResources,
                totalXP: totalXP[0]?.total || 0,
            },
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching admin stats', error: error.message });
    }
};

// Group management functions
export const getAllGroups = async (req, res) => {
    try {
        const groups = await Group.find()
            .populate('creator', 'name email picture')
            .populate('members', 'name email picture')
            .sort({ createdAt: -1 });

        res.status(200).json({ groups, count: groups.length });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching groups', error: error.message });
    }
};

export const updateGroup = async (req, res) => {
    try {
        const group = await Group.findById(req.params.id);

        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        const { name, description, domain, level, isPublic, trending } = req.body;

        if (name) group.name = name;
        if (description) group.description = description;
        if (domain) group.domain = domain;
        if (level) group.level = level;
        if (isPublic !== undefined) group.isPublic = isPublic;
        if (trending !== undefined) group.trending = trending;

        await group.save();

        const populatedGroup = await Group.findById(group._id)
            .populate('creator', 'name email picture')
            .populate('members', 'name email picture');

        res.status(200).json({
            message: 'Group updated successfully',
            group: populatedGroup,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating group', error: error.message });
    }
};

export const deleteGroup = async (req, res) => {
    try {
        const group = await Group.findById(req.params.id);

        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        // Remove group from all users
        await User.updateMany(
            { groups: group._id },
            { $pull: { groups: group._id } }
        );

        await Group.findByIdAndDelete(req.params.id);

        res.status(200).json({ message: 'Group deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting group', error: error.message });
    }
};

// Challenge management functions
export const getAllChallenges = async (req, res) => {
    try {
        const challenges = await Challenge.find()
            .populate('createdBy', 'name email picture')
            .populate('group', 'name description domain')
            .populate('participants.user', 'name email picture')
            .sort({ createdAt: -1 });

        res.status(200).json({ challenges, count: challenges.length });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching challenges', error: error.message });
    }
};

export const createChallenge = async (req, res) => {
    try {
        const { title, description, xp, difficulty, type, deadline, group, requirements, resources } = req.body;

        if (!title || !description || !xp || !difficulty || !type || !deadline) {
            return res.status(400).json({
                message: 'Title, description, XP, difficulty, type, and deadline are required',
            });
        }

        const challenge = await Challenge.create({
            title,
            description,
            xp: parseInt(xp),
            difficulty,
            type,
            deadline: new Date(deadline),
            createdBy: req.user._id,
            group: group || null,
            requirements: requirements || '',
            resources: resources || [],
        });

        // If challenge is part of a group, add it to the group
        if (group) {
            await Group.findByIdAndUpdate(group, {
                $addToSet: { challenges: challenge._id },
            });
        }

        const populatedChallenge = await Challenge.findById(challenge._id)
            .populate('createdBy', 'name email picture')
            .populate('group', 'name description domain');

        res.status(201).json({
            message: 'Challenge created successfully',
            challenge: populatedChallenge,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error creating challenge', error: error.message });
    }
};

export const updateChallenge = async (req, res) => {
    try {
        const challenge = await Challenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({ message: 'Challenge not found' });
        }

        const { title, description, xp, difficulty, type, deadline, requirements, resources, isActive } =
            req.body;

        if (title) challenge.title = title;
        if (description) challenge.description = description;
        if (xp) challenge.xp = parseInt(xp);
        if (difficulty) challenge.difficulty = difficulty;
        if (type) challenge.type = type;
        if (deadline) challenge.deadline = new Date(deadline);
        if (requirements !== undefined) challenge.requirements = requirements;
        if (resources) challenge.resources = resources;
        if (isActive !== undefined) challenge.isActive = isActive;

        await challenge.save();

        const populatedChallenge = await Challenge.findById(challenge._id)
            .populate('createdBy', 'name email picture')
            .populate('group', 'name description domain');

        res.status(200).json({
            message: 'Challenge updated successfully',
            challenge: populatedChallenge,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating challenge', error: error.message });
    }
};

export const deleteChallenge = async (req, res) => {
    try {
        const challenge = await Challenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({ message: 'Challenge not found' });
        }

        // Remove challenge from group if it exists
        if (challenge.group) {
            await Group.findByIdAndUpdate(challenge.group, {
                $pull: { challenges: challenge._id },
            });
        }

        await Challenge.findByIdAndDelete(req.params.id);

        res.status(200).json({ message: 'Challenge deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting challenge', error: error.message });
    }
};

// Resource management functions
export const getAllResources = async (req, res) => {
    try {
        const resources = await Resource.find()
            .populate('createdBy', 'name email picture')
            .populate('likes', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json({ resources, count: resources.length });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching resources', error: error.message });
    }
};

export const updateResource = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }

        const { title, description, url, type, domain, difficulty, tags, isFeatured } = req.body;

        if (title) resource.title = title;
        if (description) resource.description = description;
        if (url) resource.url = url;
        if (type) resource.type = type;
        if (domain) resource.domain = domain;
        if (difficulty) resource.difficulty = difficulty;
        if (tags) resource.tags = tags;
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

export const deleteResource = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }

        await Resource.findByIdAndDelete(req.params.id);

        res.status(200).json({ message: 'Resource deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting resource', error: error.message });
    }
};

