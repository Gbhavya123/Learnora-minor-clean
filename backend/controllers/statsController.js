import User from '../models/User.js';
import Group from '../models/Group.js';
import Resource from '../models/Resource.js';

// Get platform statistics
export const getPlatformStats = async (req, res) => {
    try {
        // Get counts
        const totalUsers = await User.countDocuments();
        const totalGroups = await Group.countDocuments();
        const totalResources = await Resource.countDocuments();
        
        // Get unique countries
        const countries = await User.distinct('country');
        const totalCountries = countries.filter(country => country && country.trim() !== '').length;

        res.status(200).json({
            stats: {
                totalUsers,
                totalGroups,
                totalResources,
                totalCountries: totalCountries || 1, // Default to 1 if no countries
            },
        });
    } catch (error) {
        console.error('Error fetching platform stats:', error);
        res.status(500).json({ 
            message: 'Error fetching platform statistics', 
            error: error.message 
        });
    }
};


