import User from '../models/User.js';
import Role from '../models/Role.js';
import { emitWebhook } from '../utils/webhookEmitter.js';
import { dispatchNotification } from './notificationController.js';
import { logActivity } from './activityLogController.js';

export const getUsers = async (req, res) => {
    try {
        let query = {};
        if (req.user.role.name !== 'Super Admin') {
            // tenantScope middleware guarantees we can't search across tenants 
            // but let's be explicit
            query.tenantId = req.user.tenantId;
        } else if (req.query.tenantId) {
            query.tenantId = req.query.tenantId;
        }

        const users = await User.find(query).select('-password').populate('role tenantId');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createUser = async (req, res) => {
    const { name, email, password, roleId, tenantId } = req.body;

    try {
        const targetTenantId = (req.user.role.name === 'Super Admin') ? tenantId : req.user.tenantId;

        const userExists = await User.findOne({ email });
        
        if (userExists) {
            if (userExists.tenants.includes(targetTenantId)) {
                return res.status(400).json({ message: 'User is already in this workspace' });
            }
            // Add existing user to the new workspace
            userExists.tenants.push(targetTenantId);
            await userExists.save();
            
            const populatedUser = await User.findById(userExists._id).populate('role', 'name');
            emitWebhook(req.user.tenantId, 'user.invited', populatedUser);
            await dispatchNotification(
                targetTenantId,
                populatedUser._id,
                'Workspace Access Granted',
                `You have been added to a new workspace!`,
                ['in-app', 'email']
            );
            return res.status(201).json(populatedUser);
        }

        const role = await Role.findById(roleId);
        if (!role) return res.status(400).json({ message: 'Role not found' });

        // Safety check: Don't allow creating Super Admins randomly
        if (role.name === 'Super Admin' && req.user.role.name !== 'Super Admin') {
            return res.status(403).json({ message: 'Not allowed to create Super Admin' });
        }

        const user = new User({
            name,
            email,
            password,
            role: roleId,
            tenantId: targetTenantId,
            tenants: targetTenantId ? [targetTenantId] : []
        });
        const savedUser = await user.save();
        const populatedUser = await User.findById(savedUser._id).populate('role', 'name');

        // Emit Webhook
        emitWebhook(req.user.tenantId, 'user.invited', populatedUser);

        // Sync native Multi-channel Notification Flow
        await dispatchNotification(
            targetTenantId,
            populatedUser._id,
            'Workspace Access Granted',
            `You have been successfully added to OrbitSaaS! Login to access your apps.`,
            ['in-app', 'email', 'push']
        );

        res.status(201).json(populatedUser);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Scoping security: User must belong to the logged-in user's Tenant unless Super Admin.
        if (req.user.role.name !== 'Super Admin' && String(user.tenantId) !== String(req.user.tenantId)) {
            return res.status(403).json({ message: 'Access denied: Tenant mismatch.' });
        }

        // Prevent deleting oneself
        if (String(user._id) === String(req.user._id)) {
            return res.status(400).json({ message: 'You cannot delete your own account.' });
        }

        await User.deleteOne({ _id: user._id });

        // Security Audit Log Entry
        await logActivity(user.tenantId, req.user._id, 'DELETE_USER', 'Users', `User ${user.email} deleted`, req.ip);

        res.json({ message: 'User removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateUserRole = async (req, res) => {
    try {
        const { roleId } = req.body;
        const user = await User.findById(req.params.id);
        
        if (!user) return res.status(404).json({ message: 'User not found' });
        
        // Target role verification
        const role = await Role.findById(roleId);
        if (!role) return res.status(400).json({ message: 'Invalid role provided' });
        
        if (req.user.role.name !== 'Super Admin' && String(user.tenantId) !== String(req.user.tenantId)) {
            return res.status(403).json({ message: 'Access denied: Tenant mismatch.' });
        }
        
        // Prevent Tenant Admins from creating Super Admins
        if (role.name === 'Super Admin' && req.user.role.name !== 'Super Admin') {
            return res.status(403).json({ message: 'Not authorized to elevate to Super Admin' });
        }
        
        user.role = roleId;
        await user.save();

        // Security Audit Log Entry
        await logActivity(user.tenantId, req.user._id, 'UPDATE_ROLE', 'Users', `User ${user.email} promoted/demoted to ${role.name}`, req.ip);
        
        const updatedUser = await User.findById(user._id).select('-password').populate('role');
        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
