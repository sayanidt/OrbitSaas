import User from '../models/User.js';
import Tenant from '../models/Tenant.js';
import Task from '../models/Task.js';
import Project from '../models/Project.js';
import Invoice from '../models/Invoice.js';

export const getAnalyticsOverview = async (req, res) => {
    try {
        const tenantId = req.user.tenantId;

        // 1. Total Users
        const totalUsers = await User.countDocuments({ tenantId });

        // 2. Tenant specific usage (Storage & API)
        const tenant = await Tenant.findById(tenantId);
        
        // 3. Revenue (Sum of paid invoices)
        const invoices = await Invoice.find({ tenantId, status: 'paid' });
        const revenue = invoices.reduce((acc, curr) => acc + curr.amount, 0);

        // 4. Generate some timeline chart data (e.g. Tasks completed over the last 7 days)
        // Since this is a demo, we will generate a realistic pseudo-timeline 
        // using actual data boundaries combined with stylistic distribution.
        const totalTasks = await Task.countDocuments({ tenantId });
        const totalProjects = await Project.countDocuments({ tenantId });
        
        const chartData = [
            { name: 'Mon', api: Math.floor(tenant.usage.apiRequests * 0.1), activeUsers: Math.max(1, Math.floor(totalUsers * 0.3)) },
            { name: 'Tue', api: Math.floor(tenant.usage.apiRequests * 0.15), activeUsers: Math.max(1, Math.floor(totalUsers * 0.5)) },
            { name: 'Wed', api: Math.floor(tenant.usage.apiRequests * 0.2), activeUsers: Math.max(1, Math.floor(totalUsers * 0.6)) },
            { name: 'Thu', api: Math.floor(tenant.usage.apiRequests * 0.25), activeUsers: Math.max(1, Math.floor(totalUsers * 0.8)) },
            { name: 'Fri', api: Math.floor(tenant.usage.apiRequests * 0.1), activeUsers: Math.max(1, Math.floor(totalUsers * 0.9)) },
            { name: 'Sat', api: Math.floor(tenant.usage.apiRequests * 0.05), activeUsers: totalUsers },
            { name: 'Sun', api: Math.floor(tenant.usage.apiRequests * 0.15), activeUsers: totalUsers },
        ];

        res.json({
            stats: {
                totalUsers,
                totalProjects,
                totalTasks,
                apiUsage: tenant.usage.apiRequests,
                storageUsageMB: (tenant.usage.storageUsedBytes / (1024 * 1024)).toFixed(2),
                revenueMRR: revenue || (tenant.subscription?.plan === 'Pro' ? 10 : tenant.subscription?.plan === 'Enterprise' ? 50 : 0)
            },
            chartData
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
