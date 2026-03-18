import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiBriefcase, FiPower, FiEdit3, FiActivity, FiDollarSign } from 'react-icons/fi';

const TenantsList = () => {
    const [tenants, setTenants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingTenant, setEditingTenant] = useState(null);

    const fetchTenants = async () => {
        try {
            const res = await axios.get('/api/tenants');
            setTenants(res.data);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch tenants');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTenants();
    }, []);

    const handleToggleStatus = async (tenantId, currentStatus) => {
        try {
            await axios.put(`/api/tenants/${tenantId}`, { isActive: !currentStatus });
            setTenants(tenants.map(t => t._id === tenantId ? { ...t, isActive: !currentStatus } : t));
        } catch (err) {
            alert('Failed to update tenant status');
        }
    };

    const handleUpdatePlan = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`/api/tenants/${editingTenant._id}`, {
                subscription: { plan: editingTenant.subscription.plan }
            });
            setTenants(tenants.map(t => t._id === editingTenant._id ? editingTenant : t));
            setEditingTenant(null);
        } catch (err) {
            alert('Failed to update tenant plan');
        }
    };

    const calculateMonthlyRevenue = (plan) => {
        switch(plan) {
            case 'Pro': return '$10.00';
            case 'Enterprise': return '$99.00';
            default: return '$0.00';
        }
    };

    const formatBytes = (bytes) => {
        if (!bytes || bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading workspaces...</div>;

    const totalRevenue = tenants.reduce((acc, curr) => {
        if (curr.subscription?.plan === 'Pro') return acc + 10;
        if (curr.subscription?.plan === 'Enterprise') return acc + 99;
        return acc;
    }, 0);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Super Admin Panel</h2>
                    <p className="text-sm text-slate-500 mt-1">Platform overview, revenue, and global workspace management.</p>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <p className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2"><FiBriefcase /> Total Tenants</p>
                    <h3 className="text-3xl font-black text-slate-800 mt-4">{tenants.length}</h3>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <p className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2"><FiActivity /> Active Workspaces</p>
                    <h3 className="text-3xl font-black text-brand-600 mt-4">{tenants.filter(t => t.isActive).length}</h3>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <p className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2"><FiPower /> Suspended</p>
                    <h3 className="text-3xl font-black text-red-500 mt-4">{tenants.filter(t => !t.isActive).length}</h3>
                </div>
                <div className="bg-emerald-500 p-6 rounded-2xl shadow-sm text-white">
                    <p className="text-xs font-bold uppercase flex items-center gap-2 opacity-90"><FiDollarSign /> MRR (Monthly)</p>
                    <h3 className="text-3xl font-black mt-4">${totalRevenue.toFixed(2)}</h3>
                </div>
            </div>

            {error && <div className="p-4 bg-red-50 text-red-600 rounded-lg">{error}</div>}

            {/* Tenants Data Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                    <h3 className="font-bold text-slate-800">Tenant Map</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 text-left text-xs uppercase font-semibold text-slate-500 tracking-wider">
                                <th className="p-4 px-6">Workspace</th>
                                <th className="p-4">Domain</th>
                                <th className="p-4">Plan & Rev</th>
                                <th className="p-4">Usage (API/Storage)</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 text-right px-6">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {tenants.map(tenant => (
                                <tr key={tenant._id} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4 px-6">
                                        <div className="font-bold text-slate-800">{tenant.name}</div>
                                        <div className="text-xs text-slate-400">ID: {tenant._id}</div>
                                    </td>
                                    <td className="p-4">
                                        <span className="text-sm text-slate-600">{tenant.domain}.orbitsaas.com</span>
                                    </td>
                                    <td className="p-4">
                                        <div className="font-bold text-brand-600">{tenant.subscription?.plan || 'Free'}</div>
                                        <div className="text-xs text-emerald-500">{calculateMonthlyRevenue(tenant.subscription?.plan)}/mo</div>
                                    </td>
                                    <td className="p-4">
                                        <div className="text-sm font-medium text-slate-600">{tenant.usage?.apiRequests || 0} reqs</div>
                                        <div className="text-xs text-slate-400">{formatBytes(tenant.usage?.storageUsedBytes)} vault</div>
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${tenant.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {tenant.isActive ? 'Active' : 'Suspended'}
                                        </span>
                                    </td>
                                    <td className="p-4 px-6 text-right space-x-2">
                                        <button 
                                            onClick={() => setEditingTenant(tenant)}
                                            className="px-3 py-1 bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800 text-xs font-bold rounded"
                                        >
                                            Edit Plan
                                        </button>
                                        <button 
                                            onClick={() => handleToggleStatus(tenant._id, tenant.isActive)}
                                            className={`px-3 py-1 text-xs font-bold rounded text-white ${tenant.isActive ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}`}
                                        >
                                            {tenant.isActive ? 'Suspend' : 'Unsuspend'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Plan Editing Modal */}
            {editingTenant && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
                        <h3 className="text-xl font-bold mb-4">Manage Plan: {editingTenant.name}</h3>
                        <form onSubmit={handleUpdatePlan} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Subscription Tier</label>
                                <select 
                                    value={editingTenant.subscription?.plan || 'Free'} 
                                    onChange={(e) => setEditingTenant({
                                        ...editingTenant, 
                                        subscription: { ...editingTenant.subscription, plan: e.target.value } 
                                    })}
                                    className="w-full p-2 border border-slate-300 rounded-lg font-medium"
                                >
                                    <option value="Free">Free ($0/mo)</option>
                                    <option value="Pro">Pro ($10/mo)</option>
                                    <option value="Enterprise">Enterprise ($99/mo)</option>
                                </select>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setEditingTenant(null)} className="px-4 py-2 text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200">Cancel</button>
                                <button type="submit" className="px-4 py-2 text-white bg-brand-600 rounded-lg hover:bg-brand-700">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TenantsList;
