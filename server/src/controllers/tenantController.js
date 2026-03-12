import Tenant from '../models/Tenant.js';

export const getTenants = async (req, res) => {
    try {
        const tenants = await Tenant.find({});
        res.json(tenants);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getTenantById = async (req, res) => {
    try {
        const tenant = await Tenant.findById(req.params.id);
        if (!tenant) return res.status(404).json({ message: 'Tenant not found' });
        res.json(tenant);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createTenant = async (req, res) => {
    const { name, domain, isActive } = req.body;

    try {
        const tenantExists = await Tenant.findOne({ domain });
        if (tenantExists) return res.status(400).json({ message: 'Domain already in use' });

        const tenant = new Tenant({ name, domain, isActive });
        const createdTenant = await tenant.save();
        res.status(201).json(createdTenant);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateTenant = async (req, res) => {
    try {
        const tenant = await Tenant.findById(req.params.id);
        if (!tenant) return res.status(404).json({ message: 'Tenant not found' });

        tenant.name = req.body.name || tenant.name;
        tenant.domain = req.body.domain || tenant.domain;
        if (req.body.isActive !== undefined) {
            tenant.isActive = req.body.isActive;
        }
        const updatedTenant = await tenant.save();
        res.json(updatedTenant);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
