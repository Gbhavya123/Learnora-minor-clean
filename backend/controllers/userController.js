import User from '../models/User.js';

// Get user profile
export const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-__v')
            .populate('groups', 'name description domain memberCount')
            .populate('completedChallenges.challenge', 'title xp difficulty type');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({ user });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user profile', error: error.message });
    }
};

// Update user profile
export const updateUserProfile = async (req, res) => {
    try {
        const { country, domain } = req.body;
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (country) user.country = country;
        if (domain) user.domain = domain;

        await user.save();

        res.status(200).json({
            message: 'Profile updated successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                country: user.country,
                domain: user.domain,
            },
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating profile', error: error.message });
    }
};

// Get user stats
export const getUserStats = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('xp level streak badges');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const nextLevelXP = (user.level + 1) * 500;
        const xpNeeded = nextLevelXP - user.xp;

        res.status(200).json({
            stats: {
                xp: user.xp,
                level: user.level,
                streak: user.streak,
                badges: user.badges.length,
                nextLevelXP,
                xpNeeded,
                progressPercentage: (user.xp / nextLevelXP) * 100,
            },
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching stats', error: error.message });
    }
};

