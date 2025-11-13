import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { determineRoleFromEmail } from '../roleHelper.js';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate JWT token
const generateToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

// Google OAuth callback
export const googleAuth = async (req, res) => {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({ message: 'Google token is required' });
        }

        if (!process.env.GOOGLE_CLIENT_ID) {
            console.error('GOOGLE_CLIENT_ID is not set in environment variables');
            return res.status(500).json({
                message: 'Server configuration error: Google Client ID is not configured'
            });
        }

        // Verify the Google token
        let ticket;
        try {
            ticket = await client.verifyIdToken({
                idToken: token,
                audience: process.env.GOOGLE_CLIENT_ID,
            });
        } catch (verifyError) {
            console.error('Google token verification error:', verifyError);
            return res.status(401).json({
                message: 'Invalid Google token. Please try logging in again.',
                error: verifyError.message
            });
        }

        const payload = ticket.getPayload();
        if (!payload) {
            return res.status(401).json({ message: 'Invalid token payload' });
        }

        const { sub: googleId, email, name, picture } = payload;

        if (!email) {
            return res.status(400).json({ message: 'Email is required from Google account' });
        }

        // Check if user exists
        let user = await User.findOne({ $or: [{ googleId }, { email }] });

        if (user) {
            // Update user info if needed
            if (!user.googleId) user.googleId = googleId;
            if (!user.picture && picture) user.picture = picture;
            if (name) user.name = name;
            user.role = determineRoleFromEmail(email);
            // Update streak and award daily login XP
            const streakUpdate = user.updateStreak();
            await user.save();
            console.log(`✅ Updated existing user: ${user.email} (${user.role})`);
        } else {
            // Create new user
            const role = determineRoleFromEmail(email);
            user = await User.create({
                googleId,
                email,
                name,
                picture: picture || '',
                role,
            });
            console.log(`✅ Created new user: ${user.email} (${user.role})`);
        }

        // Generate JWT token
        const jwtToken = generateToken(user._id);

        res.cookie('token', jwtToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        res.status(200).json({
            message: 'Authentication successful',
            token: jwtToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                picture: user.picture,
                role: user.role,
                xp: user.xp,
                level: user.level,
                streak: user.streak,
                country: user.country,
                domain: user.domain,
                createdAt: user.createdAt,
            },
        });
    } catch (error) {
        console.error('Google auth error:', error);

        // Provide more specific error messages
        if (error.message?.includes('Token used too early')) {
            return res.status(401).json({
                message: 'Token validation failed. Please try logging in again.',
                error: 'Token timing error'
            });
        }

        if (error.message?.includes('Invalid token signature')) {
            return res.status(401).json({
                message: 'Invalid token. Please check your Google OAuth configuration.',
                error: 'Token signature error'
            });
        }

        res.status(500).json({
            message: 'Authentication failed. Please try again later.',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

// Get current user
export const getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .select('-__v')
            .populate('groups', 'name description domain')
            .populate('completedChallenges.challenge', 'title xp');

        res.status(200).json({
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                picture: user.picture,
                role: user.role,
                xp: user.xp,
                level: user.level,
                streak: user.streak,
                badges: user.badges,
                country: user.country,
                domain: user.domain,
                groups: user.groups,
                completedChallenges: user.completedChallenges,
                createdAt: user.createdAt,
            },
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user', error: error.message });
    }
};

// Logout
export const logout = (req, res) => {
    res.clearCookie('token');
    res.status(200).json({ message: 'Logged out successfully' });
};

