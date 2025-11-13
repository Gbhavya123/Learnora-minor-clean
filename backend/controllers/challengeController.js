import Challenge from '../models/Challenge.js';
import User from '../models/User.js';
import Group from '../models/Group.js';

// Get all challenges
export const getAllChallenges = async (req, res) => {
    try {
        const { search, type, difficulty, group, limit } = req.query;
        const query = { isActive: true };

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
            ];
        }

        if (type) {
            query.type = type;
        }

        if (difficulty) {
            query.difficulty = difficulty;
        }

        if (group) {
            query.group = group;
        }

        let challengeQuery = Challenge.find(query)
            .populate('createdBy', 'name email picture')
            .populate('group', 'name description domain')
            .populate('participants.user', 'name email picture')
            .sort({ createdAt: -1 });

        if (limit) {
            const parsedLimit = parseInt(limit, 10);
            if (!Number.isNaN(parsedLimit) && parsedLimit > 0) {
                challengeQuery = challengeQuery.limit(parsedLimit);
            }
        }

        const challenges = await challengeQuery;

        // Add days left to each challenge
        const challengesWithDaysLeft = challenges.map((challenge) => {
            const challengeObj = challenge.toObject();
            const now = new Date();
            const deadline = new Date(challenge.deadline);
            const diffTime = deadline - now;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            challengeObj.daysLeft = diffDays > 0 ? diffDays : 0;
            challengeObj.deadlineText = diffDays > 0 ? `${diffDays} days left` : 'Expired';
            return challengeObj;
        });

        res.status(200).json({ challenges: challengesWithDaysLeft, count: challenges.length });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching challenges', error: error.message });
    }
};

// Get single challenge
export const getChallenge = async (req, res) => {
    try {
        const challenge = await Challenge.findById(req.params.id)
            .populate('createdBy', 'name email picture')
            .populate('group', 'name description domain')
            .populate('participants.user', 'name email picture xp level');

        if (!challenge) {
            return res.status(404).json({ message: 'Challenge not found' });
        }

        const challengeObj = challenge.toObject();
        const now = new Date();
        const deadline = new Date(challenge.deadline);
        const diffTime = deadline - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        challengeObj.daysLeft = diffDays > 0 ? diffDays : 0;
        challengeObj.deadlineText = diffDays > 0 ? `${diffDays} days left` : 'Expired';

        res.status(200).json({ challenge: challengeObj });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching challenge', error: error.message });
    }
};

// Create challenge (Admin only)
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

// Join challenge
export const joinChallenge = async (req, res) => {
    try {
        const challenge = await Challenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({ message: 'Challenge not found' });
        }

        if (!challenge.isActive) {
            return res.status(400).json({ message: 'This challenge is no longer active' });
        }

        // Check if user already joined
        const existingParticipant = challenge.participants.find(
            (p) => p.user.toString() === req.user._id.toString()
        );

        if (existingParticipant) {
            return res.status(400).json({ message: 'You have already joined this challenge' });
        }

        challenge.participants.push({
            user: req.user._id,
            status: 'in-progress',
        });

        await challenge.save();

        res.status(200).json({ message: 'Successfully joined challenge', challenge });
    } catch (error) {
        res.status(500).json({ message: 'Error joining challenge', error: error.message });
    }
};

// Complete challenge
export const completeChallenge = async (req, res) => {
    try {
        const challenge = await Challenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({ message: 'Challenge not found' });
        }

        const participant = challenge.participants.find(
            (p) => p.user.toString() === req.user._id.toString()
        );

        if (!participant) {
            return res.status(400).json({ message: 'You have not joined this challenge' });
        }

        if (participant.status === 'completed') {
            return res.status(400).json({ message: 'You have already completed this challenge' });
        }

        // Update participant status
        participant.status = 'completed';
        participant.completedAt = new Date();
        if (!participant.xpEarned) {
            participant.xpEarned = challenge.xp;
        }

        await challenge.save();

        // Update user XP and completed challenges
        const user = await User.findById(req.user._id);
        
        // Award challenge XP
        const challengeXP = challenge.xp;
        user.xp += challengeXP;
        
        // Update streak and get daily bonus
        const streakUpdate = user.updateStreak();
        const dailyBonus = streakUpdate.bonus;
        
        // Total XP earned (challenge + daily bonus)
        const totalXPEarned = challengeXP + dailyBonus;
        
        user.completedChallenges.push({
            challenge: challenge._id,
            completedAt: new Date(),
            xpEarned: challengeXP,
        });
        
        await user.save();

        res.status(200).json({
            message: 'Challenge completed successfully',
            xpEarned: challengeXP,
            dailyBonus: dailyBonus,
            totalXPEarned: totalXPEarned,
            newXP: user.xp,
            newLevel: user.level,
            streak: user.streak,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error completing challenge', error: error.message });
    }
};

// Update challenge (Admin or creator only)
export const updateChallenge = async (req, res) => {
    try {
        const challenge = await Challenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({ message: 'Challenge not found' });
        }

        // Check if user is admin or creator
        if (req.user.role !== 'admin' && challenge.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: 'You do not have permission to update this challenge',
            });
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

// Delete challenge (Admin or creator only)
export const deleteChallenge = async (req, res) => {
    try {
        const challenge = await Challenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({ message: 'Challenge not found' });
        }

        // Check if user is admin or creator
        if (req.user.role !== 'admin' && challenge.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: 'You do not have permission to delete this challenge',
            });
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

