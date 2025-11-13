import Notification from '../models/Notification.js';

// Get notifications for authenticated user
export const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        res.status(200).json({ notifications });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching notifications', error: error.message });
    }
};

// Mark a notification as read
export const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const notif = await Notification.findOneAndUpdate({ _id: id, user: req.user._id }, { read: true }, { new: true });
        if (!notif) return res.status(404).json({ message: 'Notification not found' });
        res.status(200).json({ notification: notif });
    } catch (error) {
        res.status(500).json({ message: 'Error marking notification', error: error.message });
    }
};

// Mark all notifications as read for the user
export const markAllRead = async (req, res) => {
    try {
        await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
        res.status(200).json({ message: 'All notifications marked as read' });
    } catch (error) {
        res.status(500).json({ message: 'Error marking notifications', error: error.message });
    }
};

export default { getNotifications, markAsRead, markAllRead };
