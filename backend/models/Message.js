import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
    // Either group (group chat) or 'to' (private message) should be set
    group: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group',
    },
    to: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    message: {
        type: String,
        required: true,
        trim: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index for faster queries
messageSchema.index({ group: 1, createdAt: -1 });

const Message = mongoose.model('Message', messageSchema);

export default Message;

