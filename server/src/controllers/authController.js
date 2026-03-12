import User from '../models/User.js';
import Role from '../models/Role.js';
import generateToken from '../utils/jwtToken.js';
import Tenant from '../models/Tenant.js';

export const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email }).populate('role');
        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role.name,
                tenantId: user.tenantId,
                token: generateToken(user._id, user.role.name, user.tenantId),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Typically used by public facing landing page to sign up a new tenant and TenantAdmin
export const registerTenant = async (req, res) => {
    const { name, email, password, companyName, domain } = req.body;

    try {
        const tenantExists = await Tenant.findOne({ domain });
        if (tenantExists) {
            return res.status(400).json({ message: 'Tenant domain already taken' });
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const tenantRole = await Role.findOne({ name: 'Tenant Admin' });
        if (!tenantRole) {
            return res.status(500).json({ message: 'System not initialized. Roles missing.' });
        }

        const tenant = await Tenant.create({ name: companyName, domain });

        const user = await User.create({
            name,
            email,
            password,
            role: tenantRole._id,
            tenantId: tenant._id,
        });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: tenantRole.name,
            tenantId: user.tenantId,
            token: generateToken(user._id, tenantRole.name, user.tenantId),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
