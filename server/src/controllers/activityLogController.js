import ActivityLog from '../models/ActivityLog.js';

/**
 * Helper function to create an activity log entry
 */
export const logActivity = async (tenantId, userId, action, module, description = '', ipAddress = '') => {
    try {
        await ActivityLog.create({
            tenantId,
            performedBy: userId,
            action,
            module,
            description,
            ipAddress
        });
    } catch (error) {
        console.error('Failed to log activity:', error);
    }
};

/**
 * @desc    Get tenant activity logs
 * @route   GET /api/activities
 * @access  Private (Super Admin / Tenant Admin)
 */
export const getActivities = async (req, res) => {
    try {
        const query = {};
        
        if (req.user.role.name !== 'Super Admin') {
            query.tenantId = req.user.tenantId;
        } else if (req.query.tenantId) {
            query.tenantId = req.query.tenantId;
        }

        const activities = await ActivityLog.find(query)
            .populate('performedBy', 'name email')
            .populate('tenantId', 'name')
            .sort({ createdAt: -1 })
            .limit(50); // Get recent 50 activities
            
        res.json(activities);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error retrieving activity logs' });
    }
};
