import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { FiCreditCard, FiCheckCircle, FiCloudRain, FiHardDrive, FiUsers, FiDownload } from 'react-icons/fi';

const Billing = () => {
    const { user } = useAuth();
    const [billingData, setBillingData] = useState(null);
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        fetchData();
        
        // Handle Stripe success/cancel redirects
        const query = new URLSearchParams(window.location.search);
        if (query.get("success")) {
            alert("Subscription updated successfully!");
        }
        if (query.get("canceled")) {
            alert("Checkout was canceled.");
        }
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [billingRes, invoicesRes] = await Promise.all([
                axios.get('/api/billing'),
                axios.get('/api/billing/invoices')
            ]);
            setBillingData(billingRes.data);
            setInvoices(invoicesRes.data);
        } catch (error) {
            console.error('Failed to fetch billing data', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpgrade = async (plan) => {
        setProcessing(true);
        try {
            const res = await axios.post('/api/billing/checkout', { plan });
            if (res.data.url) {
                window.location.href = res.data.url;
            }
        } catch (error) {
            alert(error.response?.data?.message || 'Error processing upgrade');
            setProcessing(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500 animate-pulse">Loading Billing Data...</div>;

    const { subscription, usage } = billingData || {};

    return (
        <div className="space-y-8 fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Billing & Subscription</h2>
                    <p className="text-slate-500 mt-1">Manage your workspace plan, usage, and invoices.</p>
                </div>
                {subscription?.status === 'active' && (
                    <div className="px-4 py-2 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl flex items-center gap-3 shadow-sm">
                        <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse"></div>
                        <span className="text-sm font-semibold text-green-700">Active {subscription?.plan} Plan</span>
                    </div>
                )}
            </div>

            {/* Usage Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <FiCloudRain className="w-16 h-16 text-brand-600" />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">API Requests</h3>
                    <div className="flex items-end gap-2">
                        <span className="text-4xl font-extrabold text-slate-800">{usage?.apiRequests || 0}</span>
                        <span className="text-slate-500 mb-1 font-medium">/ 10,000</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
                        <div className="bg-brand-500 h-full rounded-full" style={{ width: `${Math.min((usage?.apiRequests / 10000) * 100, 100)}%` }}></div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <FiHardDrive className="w-16 h-16 text-brand-600" />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Storage Usage</h3>
                    <div className="flex items-end gap-2">
                        <span className="text-4xl font-extrabold text-slate-800">{(usage?.storageUsedBytes / (1024*1024)).toFixed(2)}</span>
                        <span className="text-slate-500 mb-1 font-medium">MB / 5 GB</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
                        <div className="bg-brand-500 h-full rounded-full" style={{ width: `${Math.min(((usage?.storageUsedBytes||0) / (5*1024*1024*1024)) * 100, 100)}%` }}></div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <FiUsers className="w-16 h-16 text-brand-600" />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Active Users</h3>
                    <div className="flex items-end gap-2">
                        <span className="text-4xl font-extrabold text-slate-800">1</span>
                        <span className="text-slate-500 mb-1 font-medium">/ {usage?.activeUsersLimit || 5}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
                        <div className="bg-brand-500 h-full rounded-full" style={{ width: `${Math.min((1 / (usage?.activeUsersLimit || 5)) * 100, 100)}%` }}></div>
                    </div>
                </div>
            </div>

            {/* Subscription Plans */}
            <div>
                <h3 className="text-xl font-bold text-slate-800 mb-6">Upgrade Plan</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Free Plan */}
                    <div className={`bg-white rounded-3xl p-8 border-2 transition-all ${subscription?.plan === 'Free' ? 'border-brand-500 shadow-xl scale-105 z-10' : 'border-slate-100 hover:border-slate-300'}`}>
                        {subscription?.plan === 'Free' && <div className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-4 flex items-center gap-2"><FiCheckCircle /> Current Plan</div>}
                        <h4 className="text-2xl font-bold text-slate-900">Free</h4>
                        <div className="mt-4 flex items-baseline text-5xl font-extrabold pb-6 border-b border-slate-100">
                            $0<span className="ml-1 text-xl font-medium text-slate-500">/mo</span>
                        </div>
                        <ul className="mt-6 space-y-4">
                            <li className="flex items-center gap-3 text-slate-600"><FiCheckCircle className="text-brand-500" /> Up to 5 users</li>
                            <li className="flex items-center gap-3 text-slate-600"><FiCheckCircle className="text-brand-500" /> Community Support</li>
                            <li className="flex items-center gap-3 text-slate-600"><FiCheckCircle className="text-brand-500" /> 1 GB Storage</li>
                        </ul>
                        <button disabled className="mt-8 w-full block py-3 px-4 rounded-xl text-center font-bold bg-slate-100 text-slate-400 cursor-not-allowed">
                            {subscription?.plan === 'Free' ? 'Active' : 'Downgrade'}
                        </button>
                    </div>

                    {/* Pro Plan */}
                    <div className={`bg-slate-900 rounded-3xl p-8 border-2 relative transition-all ${subscription?.plan === 'Pro' ? 'border-brand-500 shadow-[0_0_30px_rgba(79,70,229,0.3)] scale-105 z-10' : 'border-slate-800 hover:border-slate-700'}`}>
                        {subscription?.plan === 'Pro' && <div className="text-xs font-bold uppercase tracking-wider text-brand-400 mb-4 flex items-center gap-2"><FiCheckCircle /> Current Plan</div>}
                        {!subscription || subscription.plan !== 'Pro' && <div className="absolute top-0 right-8 transform -translate-y-1/2 bg-gradient-to-r from-brand-600 to-indigo-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">Most Popular</div>}
                        <h4 className="text-2xl font-bold text-white">Pro</h4>
                        <div className="mt-4 flex items-baseline text-5xl font-extrabold text-white pb-6 border-b border-slate-800">
                            $10<span className="ml-1 text-xl font-medium text-slate-400">/mo</span>
                        </div>
                        <ul className="mt-6 space-y-4">
                            <li className="flex items-center gap-3 text-slate-300"><FiCheckCircle className="text-brand-400" /> Up to 20 users</li>
                            <li className="flex items-center gap-3 text-slate-300"><FiCheckCircle className="text-brand-400" /> Priority Support</li>
                            <li className="flex items-center gap-3 text-slate-300"><FiCheckCircle className="text-brand-400" /> 50 GB Storage</li>
                            <li className="flex items-center gap-3 text-slate-300"><FiCheckCircle className="text-brand-400" /> Advanced Analytics</li>
                        </ul>
                        <button 
                            onClick={() => handleUpgrade('Pro')}
                            disabled={processing || subscription?.plan === 'Pro'}
                            className="mt-8 w-full block py-3 px-4 rounded-xl text-center font-bold bg-brand-500 text-white hover:bg-brand-600 transition-colors disabled:opacity-50"
                        >
                            {subscription?.plan === 'Pro' ? 'Active' : 'Upgrade to Pro'}
                        </button>
                    </div>

                    {/* Enterprise Plan */}
                    <div className={`bg-white rounded-3xl p-8 border-2 transition-all ${subscription?.plan === 'Enterprise' ? 'border-brand-500 shadow-xl scale-105 z-10' : 'border-slate-100 hover:border-slate-300'}`}>
                        {subscription?.plan === 'Enterprise' && <div className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-4 flex items-center gap-2"><FiCheckCircle /> Current Plan</div>}
                        <h4 className="text-2xl font-bold text-slate-900">Enterprise</h4>
                        <div className="mt-4 flex items-baseline text-5xl font-extrabold pb-6 border-b border-slate-100">
                            $50<span className="ml-1 text-xl font-medium text-slate-500">/mo</span>
                        </div>
                        <ul className="mt-6 space-y-4">
                            <li className="flex items-center gap-3 text-slate-600"><FiCheckCircle className="text-brand-500" /> Unlimited users</li>
                            <li className="flex items-center gap-3 text-slate-600"><FiCheckCircle className="text-brand-500" /> 24/7 Dedicated Support</li>
                            <li className="flex items-center gap-3 text-slate-600"><FiCheckCircle className="text-brand-500" /> Unlimited Storage</li>
                            <li className="flex items-center gap-3 text-slate-600"><FiCheckCircle className="text-brand-500" /> Custom Integrations</li>
                        </ul>
                        <button 
                            onClick={() => handleUpgrade('Enterprise')}
                            disabled={processing || subscription?.plan === 'Enterprise'}
                            className="mt-8 w-full block py-3 px-4 rounded-xl text-center font-bold border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
                        >
                            {subscription?.plan === 'Enterprise' ? 'Active' : 'Contact Sales'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Invoices History */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="px-6 py-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">Billing History</h3>
                    <FiCreditCard className="text-slate-400 w-5 h-5" />
                </div>
                <div className="divide-y divide-slate-100">
                    {invoices.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">No invoices yet.</div>
                    ) : (
                        invoices.map((inv) => (
                            <div key={inv._id} className="p-6 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center text-brand-600">
                                        <FiCreditCard />
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800">{inv.invoiceId}</p>
                                        <p className="text-sm text-slate-500">{new Date(inv.createdAt).toLocaleDateString()} &middot; {inv.status.toUpperCase()}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <span className="font-bold text-slate-800">${inv.amount.toFixed(2)} {inv.currency.toUpperCase()}</span>
                                    <button className="text-brand-600 hover:text-brand-800 p-2 hover:bg-brand-50 rounded-lg transition-colors" title="Download Invoice">
                                        <FiDownload className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Billing;
