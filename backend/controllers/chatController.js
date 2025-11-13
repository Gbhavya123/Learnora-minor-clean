import Message from '../models/Message.js';
import Group from '../models/Group.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

// Get chat messages for a group
export const getGroupMessages = async (req, res) => {
    try {
        const { groupId } = req.params;
        const { limit = 50 } = req.query;

        // Verify user is a member of the group
        const group = await Group.findById(groupId);
        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        const isMember = group.members.some(
            (memberId) => memberId.toString() === req.user._id.toString()
        );

        if (!isMember && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'You must be a member to view messages' });
        }

        const messages = await Message.find({ group: groupId })
            .populate('user', 'name email picture')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .lean();

        // Reverse to show oldest first
        messages.reverse();

        res.status(200).json({ messages });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching messages', error: error.message });
    }
};

// Send a message (used by Socket.io). Supports group messages and private messages.
export const createMessage = async ({ groupId = null, toUserId = null, userId, messageText }) => {
    try {
        const createObj = {
            user: userId,
            message: messageText,
        };

        if (groupId) createObj.group = groupId;
        if (toUserId) createObj.to = toUserId;

        const message = await Message.create(createObj);

        const populatedMessage = await Message.findById(message._id)
            .populate('user', 'name email picture')
            .lean();

        // Create notifications for recipients
        try {
            if (groupId) {
                const group = await Group.findById(groupId).select('members name');
                if (group && group.members && group.members.length) {
                    const recipients = group.members.filter(m => m.toString() !== userId.toString());
                    const notifDocs = recipients.map(r => ({
                        user: r,
                        sender: userId,
                        group: groupId,
                        type: 'message',
                        title: `${populatedMessage.user?.name || 'Someone'} sent a message in ${group.name || 'your group'}`,
                        message: messageText,
                        link: `/groups/${groupId}`,
                    }));

                    if (notifDocs.length) {
                        await Notification.insertMany(notifDocs);
                    }
                }
            } else if (toUserId) {
                // Private message: notify the recipient
                await Notification.create({
                    user: toUserId,
                    sender: userId,
                    type: 'private_message',
                    title: `${populatedMessage.user?.name || 'Someone'} sent you a direct message`,
                    message: messageText,
                    link: `/messages/${userId}`,
                });
            }
        } catch (notifErr) {
            console.error('Failed to create notifications for message:', notifErr.message || notifErr);
        }

        return populatedMessage;
    } catch (error) {
        throw new Error(`Error creating message: ${error.message}`);
    }
};

// Get private messages between authenticated user and other user
export const getPrivateMessages = async (req, res) => {
    try {
        const otherUserId = req.params.userId;
        const { limit = 100 } = req.query;

        // Fetch messages where (user = me and to = other) OR (user = other and to = me)
        const messages = await Message.find({
            $or: [
                { user: req.user._id, to: otherUserId },
                { user: otherUserId, to: req.user._id }
            ]
        })
            .populate('user', 'name email picture')
            .sort({ createdAt: 1 })
            .limit(parseInt(limit))
            .lean();

        res.status(200).json({ messages });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching private messages', error: error.message });
    }
};

