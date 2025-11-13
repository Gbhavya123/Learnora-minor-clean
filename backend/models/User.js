import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    picture: {
        type: String,
        default: ''
    },
    role: {
        type: String,
        enum: ['student', 'admin'],
        default: 'student'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    xp: {
        type: Number,
        default: 0
    },
    level: {
        type: Number,
        default: 1
    },
    streak: {
        type: Number,
        default: 0
    },
    lastActiveDate: {
        type: Date,
        default: Date.now
    },
    badges: [{
        type: String
    }],
    country: {
        type: String,
        default: ''
    },
    domain: {
        type: String,
        default: ''
    },
    groups: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group'
    }],
    completedChallenges: [{
        challenge: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Challenge'
        },
        completedAt: {
            type: Date,
            default: Date.now
        },
        xpEarned: {
            type: Number,
            default: 0
        }
    }],
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Calculate level based on XP (every 500 XP = 1 level)
userSchema.methods.calculateLevel = function () {
    this.level = Math.floor(this.xp / 500) + 1;
    return this.level;
};

// Update streak and award daily XP
userSchema.methods.updateStreak = function () {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastActive = new Date(this.lastActiveDate);
    lastActive.setHours(0, 0, 0, 0);
    const diffTime = today - lastActive;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    let streakBonus = 0;

    if (diffDays === 0) {
        // Already active today - no bonus
        return { streak: this.streak, bonus: 0 };
    } else if (diffDays === 1) {
        // Consecutive day - maintain or increase streak
        this.streak += 1;
        // Award daily streak XP: base 10 XP + 5 XP per streak day (max 50 XP per day)
        streakBonus = Math.min(10 + (this.streak * 5), 50);
        this.xp += streakBonus;
    } else {
        // Streak broken - reset to 1
        this.streak = 1;
        // Award base daily login XP
        streakBonus = 10;
        this.xp += streakBonus;
    }

    this.lastActiveDate = today;
    return { streak: this.streak, bonus: streakBonus };
};

// Pre-save middleware
userSchema.pre('save', function (next) {
    this.calculateLevel();
    this.updatedAt = Date.now();
    next();
});

const User = mongoose.model('User', userSchema);

export default User;

