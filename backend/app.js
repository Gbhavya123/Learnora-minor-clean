import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';
import User from './models/User.js';
import { createMessage } from './controllers/chatController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import routes
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import groupRoutes from './routes/groupRoutes.js';
import challengeRoutes from './routes/challengeRoutes.js';
import resourceRoutes from './routes/resourceRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

// Load environment variables
dotenv.config();

// Validate required environment variables
if (!process.env.GOOGLE_CLIENT_ID) {
    console.error('⚠️  WARNING: GOOGLE_CLIENT_ID is not set in environment variables!');
    console.error('   Google OAuth will not work without this.');
    console.error('   Please add GOOGLE_CLIENT_ID to your backend/.env file');
}

if (!process.env.GOOGLE_CLIENT_SECRET) {
    console.error('⚠️  WARNING: GOOGLE_CLIENT_SECRET is not set in environment variables!');
    console.error('   Google OAuth will not work without this.');
    console.error('   Please add GOOGLE_CLIENT_SECRET to your backend/.env file');
}

if (!process.env.JWT_SECRET) {
    console.error('⚠️  WARNING: JWT_SECRET is not set in environment variables!');
    console.error('   Authentication will not work without this.');
    console.error('   Please add JWT_SECRET to your backend/.env file');
}

const app = express();

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:8080',
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database connection
mongoose
    .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/learnora-connect', {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    })
    .then(() => {
        console.log('✅ Connected to MongoDB');
    })
    .catch((error) => {
        console.error('❌ MongoDB connection error:', error);
        process.exit(1);
    });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/challenges', challengeRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.status(200).json({ message: 'Server is running', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        message: err.message || 'Internal server error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
});

const PORT = process.env.PORT || 5000;

// Create HTTP server
const httpServer = createServer(app);

// Initialize Socket.io
const io = new Server(httpServer, {
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:8080',
        credentials: true,
    },
});

// Socket.io authentication middleware
io.use(async (socket, next) => {
    try {
        const token = socket.handshake.auth.token;
        if (!token) {
            return next(new Error('Authentication error'));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select('name email picture role');

        if (!user) {
            return next(new Error('User not found'));
        }

        socket.userId = user._id.toString();
        socket.user = user;
        next();
    } catch (error) {
        next(new Error('Authentication error'));
    }
});

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.user.name} (${socket.userId})`);

    // Join personal room so private messages can be emitted to this user
    socket.join(`user-${socket.userId}`);

    // Join group room
    socket.on('join-group', async (groupId) => {
        socket.join(`group-${groupId}`);
        console.log(`User ${socket.user.name} joined group ${groupId}`);
    });

    // Leave group room
    socket.on('leave-group', (groupId) => {
        socket.leave(`group-${groupId}`);
        console.log(`User ${socket.user.name} left group ${groupId}`);
    });

    // Handle group message
    socket.on('send-message', async ({ groupId, message }) => {
        try {
            const newMessage = await createMessage({ groupId, userId: socket.userId, messageText: message });

            // Broadcast to all users in the group
            io.to(`group-${groupId}`).emit('new-message', newMessage);
        } catch (error) {
            socket.emit('error', { message: 'Failed to send message' });
        }
    });

    // Handle private message
    socket.on('send-private', async ({ toUserId, message }) => {
        try {
            const newMessage = await createMessage({ toUserId, userId: socket.userId, messageText: message });

            // Emit to recipient's personal room
            io.to(`user-${toUserId}`).emit('new-private-message', newMessage);
            // Also emit back to sender so their UI can update
            socket.emit('new-private-message', newMessage);
        } catch (error) {
            socket.emit('error', { message: 'Failed to send private message' });
        }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
        console.log(`❌ User disconnected: ${socket.user.name}`);
    });
});

httpServer.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`💬 Socket.io server initialized`);
});

export default app;

