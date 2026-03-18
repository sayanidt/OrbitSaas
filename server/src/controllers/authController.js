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
                tenants: user.tenants,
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

        const tenantRole = await Role.findOne({ name: 'Tenant Admin' });
        if (!tenantRole) {
            return res.status(500).json({ message: 'System not initialized. Roles missing.' });
        }

        const userExists = await User.findOne({ email });
        
        // If user already exists, authenticate them and add the new workspace
        if (userExists) {
            if (!(await userExists.matchPassword(password))) {
                return res.status(401).json({ message: 'Email already registered. Invalid password to link accounts.' });
            }

            const tenant = await Tenant.create({ name: companyName, domain });
            userExists.tenants.push(tenant._id);
            userExists.tenantId = tenant._id; // Switch active context to new workspace
            
            // Note: If user was a normal 'User' in previous tenant, creating a tenant makes them a 'Tenant Admin' globally here.
            // This is a trade-off in the global role system.
            userExists.role = tenantRole._id;
            await userExists.save();

            const populatedUser = await User.findById(userExists._id).populate('role', 'name');

            return res.status(201).json({
                _id: populatedUser._id,
                name: populatedUser.name,
                email: populatedUser.email,
                role: populatedUser.role.name,
                tenantId: populatedUser.tenantId,
                tenants: populatedUser.tenants,
                token: generateToken(populatedUser._id, populatedUser.role.name, populatedUser.tenantId),
            });
        }

        // Standard flow for completely new user
        const tenant = await Tenant.create({ name: companyName, domain });

        const user = await User.create({
            name,
            email,
            password,
            role: tenantRole._id,
            tenantId: tenant._id,
            tenants: [tenant._id]
        });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: tenantRole.name,
            tenantId: user.tenantId,
            tenants: user.tenants,
            token: generateToken(user._id, tenantRole.name, user.tenantId),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const switchTenant = async (req, res) => {
    try {
        const { targetTenantId } = req.body;
        const user = await User.findById(req.user._id).populate('role');
        
        // Ensure user belongs to the target tenant OR is a Super Admin
        if (user.role.name !== 'Super Admin' && !user.tenants.includes(targetTenantId)) {
            return res.status(403).json({ message: 'Not authorized for this workspace' });
        }
        
        user.tenantId = targetTenantId;
        await user.save();
        
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role.name,
            tenantId: user.tenantId,
            tenants: user.tenants,
            token: generateToken(user._id, user.role.name, user.tenantId)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
