import Group from '../models/Group.js';
import User from '../models/User.js';

// Get all groups
export const getAllGroups = async (req, res) => {
    try {
        const { search, domain, level, limit } = req.query;
        const query = {};

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { domain: { $regex: search, $options: 'i' } },
            ];
        }

        if (domain) {
            query.domain = { $regex: domain, $options: 'i' };
        }

        if (level) {
            query.level = level;
        }

        let groupQuery = Group.find(query)
            .populate('creator', 'name email picture')
            .populate('members', 'name email picture')
            .sort({ memberCount: -1, createdAt: -1 });

        if (limit) {
            const parsedLimit = parseInt(limit, 10);
            if (!Number.isNaN(parsedLimit) && parsedLimit > 0) {
                groupQuery = groupQuery.limit(parsedLimit);
            }
        }

        const groups = await groupQuery;

        res.status(200).json({ groups, count: groups.length });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching groups', error: error.message });
    }
};

// Get single group
export const getGroup = async (req, res) => {
    try {
        const group = await Group.findById(req.params.id)
            .populate('creator', 'name email picture')
            .populate('members', 'name email picture xp level')
            .populate('challenges', 'title description xp difficulty type deadline');

        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        res.status(200).json({ group });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching group', error: error.message });
    }
};

// Create group (Admin only)
export const createGroup = async (req, res) => {
    try {
        const { name, description, domain, level, isPublic } = req.body;

        if (!name || !description || !domain) {
            return res.status(400).json({ message: 'Name, description, and domain are required' });
        }

        const group = await Group.create({
            name,
            description,
            domain,
            level: level || 'All Levels',
            isPublic: isPublic !== undefined ? isPublic : true,
            creator: req.user._id,
            members: [req.user._id],
        });

        // Add group to user's groups
        await User.findByIdAndUpdate(req.user._id, {
            $addToSet: { groups: group._id },
        });

        const populatedGroup = await Group.findById(group._id)
            .populate('creator', 'name email picture')
            .populate('members', 'name email picture');

        res.status(201).json({
            message: 'Group created successfully',
            group: populatedGroup,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error creating group', error: error.message });
    }
};

// Join group
export const joinGroup = async (req, res) => {
    try {
        const group = await Group.findById(req.params.id);

        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        if (group.members.includes(req.user._id)) {
            return res.status(400).json({ message: 'You are already a member of this group' });
        }

        group.members.push(req.user._id);
        await group.save();

        // Add group to user's groups
        await User.findByIdAndUpdate(req.user._id, {
            $addToSet: { groups: group._id },
        });

        res.status(200).json({ message: 'Successfully joined group', group });
    } catch (error) {
        res.status(500).json({ message: 'Error joining group', error: error.message });
    }
};

// Leave group
export const leaveGroup = async (req, res) => {
    try {
        const group = await Group.findById(req.params.id);

        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        if (!group.members.includes(req.user._id)) {
            return res.status(400).json({ message: 'You are not a member of this group' });
        }

        group.members = group.members.filter(
            (memberId) => memberId.toString() !== req.user._id.toString()
        );
        await group.save();

        // Remove group from user's groups
        await User.findByIdAndUpdate(req.user._id, {
            $pull: { groups: group._id },
        });

        res.status(200).json({ message: 'Successfully left group' });
    } catch (error) {
        res.status(500).json({ message: 'Error leaving group', error: error.message });
    }
};

// Update group (Admin or creator only)
export const updateGroup = async (req, res) => {
    try {
        const group = await Group.findById(req.params.id);

        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        // Check if user is admin or creator
        if (req.user.role !== 'admin' && group.creator.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'You do not have permission to update this group' });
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

// Delete group (Admin or creator only)
export const deleteGroup = async (req, res) => {
    try {
        const group = await Group.findById(req.params.id);

        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        // Check if user is admin or creator
        if (req.user.role !== 'admin' && group.creator.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'You do not have permission to delete this group' });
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

// Remove member from group (Admin only)
export const removeMemberFromGroup = async (req, res) => {
    try {
        const { groupId, userId } = req.params;

        const group = await Group.findById(groupId);

        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        // Only admin can remove members
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Only admins can remove members from groups' });
        }

        // Check if user is a member
        if (!group.members.includes(userId)) {
            return res.status(400).json({ message: 'User is not a member of this group' });
        }

        // Remove member from group
        group.members = group.members.filter(
            (memberId) => memberId.toString() !== userId
        );
        await group.save();

        // Remove group from user's groups
        await User.findByIdAndUpdate(userId, {
            $pull: { groups: group._id },
        });

        const populatedGroup = await Group.findById(group._id)
            .populate('creator', 'name email picture')
            .populate('members', 'name email picture');

        res.status(200).json({
            message: 'Member removed successfully',
            group: populatedGroup,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error removing member', error: error.message });
    }
};

