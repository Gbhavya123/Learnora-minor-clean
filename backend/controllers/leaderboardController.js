import User from '../models/User.js';

// Get leaderboard
export const getLeaderboard = async (req, res) => {
    try {
        const { domain } = req.query;
        const query = { role: 'student' }; // Only show students in leaderboard

        if (domain) {
            query.domain = { $regex: domain, $options: 'i' };
        }

        const users = await User.find(query)
            .select('name email picture xp level streak badges country domain completedChallenges groups lastActiveDate')
            .sort({ xp: -1 });

        // Add rank and activeness metrics to each user
        const usersWithRank = users.map((user, index) => {
            const userObj = user.toObject();
            userObj.rank = index + 1;

            // Calculate activeness metrics
            const challengesCompleted = user.completedChallenges?.length || 0;
            const groupsJoined = user.groups?.length || 0;
            const lastActive = new Date(user.lastActiveDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            lastActive.setHours(0, 0, 0, 0);
            const daysSinceActive = Math.floor((today - lastActive) / (1000 * 60 * 60 * 24));
            const isActiveToday = daysSinceActive === 0;

            // Activeness score: XP + (streak * 10) + (challenges * 5) + (groups * 3)
            userObj.activenessScore = user.xp + (user.streak * 10) + (challengesCompleted * 5) + (groupsJoined * 3);
            userObj.challengesCompleted = challengesCompleted;
            userObj.groupsJoined = groupsJoined;
            userObj.isActiveToday = isActiveToday;
            userObj.daysSinceActive = daysSinceActive;

            return userObj;
        });

        // Re-sort by activeness score if needed (optional - can sort by XP or activeness)
        // usersWithRank.sort((a, b) => b.activenessScore - a.activenessScore);

        // Get total stats (only students)
        const totalUsers = await User.countDocuments(query);
        const totalXP = await User.aggregate([
            { $match: query },
            { $group: { _id: null, total: { $sum: '$xp' } } },
        ]);
        const maxStreak = await User.findOne(query).sort({ streak: -1 }).select('streak');
        const topUser = usersWithRank[0] || null;

        res.status(200).json({
            leaderboard: usersWithRank,
            stats: {
                totalUsers,
                totalXP: totalXP[0]?.total || 0,
                maxStreak: maxStreak?.streak || 0,
                topXP: topUser?.xp || 0,
            },
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching leaderboard', error: error.message });
    }
};

// Get user rank
export const getUserRank = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('xp domain role');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Admins don't have ranks
        if (user.role === 'admin') {
            return res.status(200).json({
                rank: null,
                message: 'Admins are not ranked in the leaderboard',
                xp: user.xp,
                domain: user.domain,
            });
        }

        const query = user.domain ? { domain: user.domain, role: 'student' } : { role: 'student' };
        const usersAbove = await User.countDocuments({
            ...query,
            xp: { $gt: user.xp },
        });

        const rank = usersAbove + 1;

        res.status(200).json({
            rank,
            xp: user.xp,
            domain: user.domain,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user rank', error: error.message });
    }
};

