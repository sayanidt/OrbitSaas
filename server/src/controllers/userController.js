import User from '../models/User.js';
import Role from '../models/Role.js';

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
        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: 'Email already exists' });

        const role = await Role.findById(roleId);
        if (!role) return res.status(400).json({ message: 'Role not found' });

        // Safety check: Don't allow creating Super Admins randomly
        if (role.name === 'Super Admin' && req.user.role.name !== 'Super Admin') {
            return res.status(403).json({ message: 'Not allowed to create Super Admin' });
        }

        const targetTenantId = (req.user.role.name === 'Super Admin') ? tenantId : req.user.tenantId;

        const user = await User.create({
            name,
            email,
            password,
            role: roleId,
            tenantId: targetTenantId
        });

        const populatedUser = await User.findById(user._id).select('-password').populate('role');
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
        res.json({ message: 'User removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
