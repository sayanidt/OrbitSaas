import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Role from '../models/Role.js';
import ApiKey from '../models/ApiKey.js';

export const protect = async (req, res, next) => {
    let token;

    // Direct API Key integration support
    const apiKeyHeader = req.headers['x-api-key'];
    if (apiKeyHeader) {
        try {
            const apiKey = await ApiKey.findOne({ key: apiKeyHeader, isActive: true });
            if (apiKey) {
                req.user = await User.findById(apiKey.createdBy).select('-password').populate('role');
                if (req.user) {
                    apiKey.lastUsedAt = new Date();
                    await apiKey.save();
                    return next();
                }
            }
            return res.status(401).json({ message: 'Not authorized, invalid API key' });
        } catch (err) {
            return res.status(500).json({ message: 'API Key execution failed' });
        }
    }

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            req.user = await User.findById(decoded.id).select('-password').populate('role');
            if (!req.user) {
                return res.status(401).json({ message: 'Not authorized, user not found' });
            }
            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !req.user.role || !roles.includes(req.user.role.name)) {
            return res.status(403).json({ message: `User role ${req.user.role ? req.user.role.name : 'Unknown'} is not authorized to access this route` });
        }
        next();
    };
};

// Ensure action is taken within the same tenant except for SuperAdmin
export const tenantScope = (req, res, next) => {
    if (req.user && req.user.role && req.user.role.name === 'Super Admin') {
        return next();
    }

    const isTenantRoute = req.baseUrl && req.baseUrl.includes('/api/tenants');
    let requestedTenantId = req.params.tenantId || req.body.tenantId || req.query.tenantId;
    if (isTenantRoute && req.params.id) {
        requestedTenantId = req.params.id;
    }

    if (requestedTenantId && String(req.user.tenantId) !== String(requestedTenantId)) {
        return res.status(403).json({ message: 'Access denied: Tenant mismatch.' });
    }

    // Inject tenantId locally to body if missing so controllers know context
    if (!req.body.tenantId && req.user.tenantId) {
        req.body.tenantId = req.user.tenantId;
    }

    next();
};
