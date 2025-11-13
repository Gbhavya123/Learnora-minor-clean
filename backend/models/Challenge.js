import mongoose from 'mongoose';

const challengeSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    xp: {
        type: Number,
        required: true,
        min: 0
    },
    difficulty: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced', 'All Levels'],
        required: true
    },
    type: {
        type: String,
        enum: ['Project', 'Coding', 'Quiz', 'Design', 'Backend', 'Frontend'],
        required: true
    },
    deadline: {
        type: Date,
        required: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    group: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group',
        default: null
    },
    participants: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        joinedAt: {
            type: Date,
            default: Date.now
        },
        status: {
            type: String,
            enum: ['in-progress', 'completed', 'abandoned'],
            default: 'in-progress'
        },
        completedAt: {
            type: Date
        },
        xpEarned: {
            type: Number,
            default: 0
        }
    }],
    participantCount: {
        type: Number,
        default: 0
    },
    requirements: {
        type: String,
        default: ''
    },
    resources: [{
        type: String
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update participant count before save
challengeSchema.pre('save', function (next) {
    this.participantCount = this.participants.length;
    this.updatedAt = Date.now();
    next();
});

// Calculate days left
challengeSchema.virtual('daysLeft').get(function () {
    const now = new Date();
    const deadline = new Date(this.deadline);
    const diffTime = deadline - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
});

challengeSchema.set('toJSON', { virtuals: true });

const Challenge = mongoose.model('Challenge', challengeSchema);

export default Challenge;

