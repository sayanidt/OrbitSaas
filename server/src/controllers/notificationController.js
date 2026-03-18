import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { sendEmail } from '../utils/emailService.js';

export const getMyNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({ 
            recipient: req.user._id,
            tenantId: req.user.tenantId,
            type: 'in-app'
        }).sort({ createdAt: -1 }).limit(20);
        
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching notifications' });
    }
};

export const markAsRead = async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.id, recipient: req.user._id },
            { read: true },
            { new: true }
        );
        res.json(notification);
    } catch (error) {
        res.status(500).json({ message: 'Server error updating notification' });
    }
};

// Dispatch Core Subsystem
export const dispatchNotification = async (tenantId, recipientId, title, message, types = ['in-app']) => {
    try {
        const user = await User.findById(recipientId);
        if (!user) return;

        // 1. In-App Notification Flow
        if (types.includes('in-app')) {
            await Notification.create({
                tenantId,
                recipient: recipientId,
                type: 'in-app',
                title,
                message
            });
        }

        // 2. Email Notification Flow (Nodemailer/SendGrid logic)
        if (types.includes('email')) {
            await sendEmail({
                to: user.email,
                subject: title,
                html: `<div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
                        <h2 style="color: #4f46e5;">✨ OrbitSaaS Alert</h2>
                        <h4 style="color: #111;">${title}</h4>
                        <p style="color: #333; font-size: 16px;">${message}</p>
                        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                        <p style="color: #999; font-size: 12px;">This is an automated notification managed by OrbitSaaS.</p>
                       </div>`
            });
        }
        
        // 3. Native Web-Push
        if (types.includes('push')) {
           // We map the console output for verification, as front-end requires active VAPID sub
           console.log(`[PUSH INITIATED] \nTarget User: ${user.name}\nTitle: ${title}\nBody: ${message}`);
        }

    } catch (error) {
        console.error("Error dispatching notification:", error);
    }
};
