import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { FiTrendingUp, FiUsers, FiHardDrive, FiActivity } from 'react-icons/fi';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const DashboardHome = () => {
    const { user, token } = useAuth();
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    // AI Report states
    const [aiReport, setAiReport] = useState('');
    const [aiReportLoading, setAiReportLoading] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const res = await axios.get('/api/analytics');
                setAnalytics(res.data);
            } catch (error) {
                console.error("Dashboard Analytics Error", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalytics();
    }, []);

    const generateAIReport = async () => {
        try {
            setAiReportLoading(true);
            setShowReportModal(true);
            const res = await axios.post('/api/ai/reports/generate', 
                { dateRange: 'last 7 days' },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setAiReport(res.data.report || 'No active metrics could be quantified.');
        } catch (error) {
            setAiReport(error.response?.data?.message || 'Error generating report. Check AI setup capabilities.');
        } finally {
            setAiReportLoading(false);
        }
    };

    const stats = [
        { title: 'Total Users', value: analytics?.stats?.totalUsers || 0, change: '+12%', icon: FiUsers, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { title: 'API Requests', value: analytics?.stats?.apiUsage || 0, change: '+34%', icon: FiActivity, color: 'text-brand-500', bg: 'bg-brand-500/10' },
        { title: 'Active Storage', value: `${analytics?.stats?.storageUsageMB || 0} MB`, change: '-2%', icon: FiHardDrive, color: 'text-purple-500', bg: 'bg-purple-500/10' },
        { title: 'Revenue (MRR)', value: `$${analytics?.stats?.revenueMRR || 0}`, change: '+18%', icon: FiTrendingUp, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    ];

    if (loading) return <div className="p-8 text-center text-slate-500 animate-pulse">Computing Analytics...</div>;

    return (
        <div className="space-y-8 fade-in">

            {/* Industrial Hero Header */}
            <div className="pt-8 pb-12 flex flex-col md:flex-row md:items-center justify-between text-left">
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <span className="w-2 h-2 bg-brand-500 rounded-sm animate-pulse"></span>
                        <span className="text-brand-500 font-bold tracking-widest text-xs uppercase">Terminal Status: Active</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-white tracking-widest uppercase leading-tight">
                        Dashboard <br />
                        <span className="text-accent-mint">&gt; Overview</span>
                    </h1>
                </div>
                <div className="mt-6 md:mt-0 flex gap-4">
                    <button className="px-6 py-3 bg-transparent border-2 border-slate-600 text-white font-bold rounded-xl hover:bg-slate-800 transition shadow-sm uppercase tracking-wide text-sm flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        Export
                    </button>
                    <button onClick={generateAIReport} className="flex items-center gap-2 px-6 py-3 bg-accent-mint text-slate-900 font-bold rounded-xl hover:bg-accent-mintHover transition shadow-lg shadow-accent-mint/20 border-2 border-accent-mintHover uppercase tracking-wide text-sm">
                        <FiActivity /> AI Report
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <div key={i} className="industrial-card bg-white p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all group cursor-pointer relative overflow-hidden">
                        
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`w-12 h-12 rounded-lg flex items-center justify-center bg-slate-800 border-2 border-slate-700 text-brand-500 group-hover:scale-110 transition-transform`}>
                                    <stat.icon size={24} />
                                </div>
                                <span className={`text-sm font-bold px-2 py-1 rounded bg-slate-800 border ${stat.change.startsWith('+') ? 'text-accent-mint border-accent-mint/30' : 'text-red-500 border-red-500/30'}`}>
                                    {stat.change}
                                </span>
                            </div>

                            <h3 className="text-slate-500 text-sm font-bold tracking-widest uppercase">{stat.title}</h3>
                            <p className="text-3xl font-black text-slate-800 tracking-tight mt-1 group-hover:text-brand-500 transition-colors">
                                {stat.value}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 pb-12">
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-6 shadow-sm min-h-[400px]">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <svg className="w-5 h-5 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                            Usage Analytics overview
                        </h3>
                        <select className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-brand-500 focus:border-brand-500 block p-2">
                            <option>Last 7 days</option>
                            <option>Last 30 days</option>
                        </select>
                    </div>
                    
                    <div className="h-72 w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={analytics?.chartData || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorApi" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                                <Tooltip 
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                    cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                                />
                                <Area type="monotone" dataKey="activeUsers" name="Active Network" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" />
                                <Area type="monotone" dataKey="api" name="API Dispatches" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorApi)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <svg className="w-5 h-5 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                        Recent Activity
                    </h3>
                    <div className="space-y-6">
                        
                        <div className="flex gap-4">
                            <div className="w-2 h-2 mt-2 rounded-full bg-brand-500 shrink-0 shadow shadow-brand-500/50"></div>
                            <div>
                                <p className="text-sm text-slate-700 font-medium">New Analytics dashboard deployed</p>
                                <p className="text-xs text-slate-400 mt-1">Just now</p>
                            </div>
                        </div>

                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex gap-4">
                                <div className="w-2 h-2 mt-2 rounded-full bg-slate-300 shrink-0"></div>
                                <div>
                                    <p className="text-sm text-slate-600 font-medium">{i === 1 ? 'Projects accessed by team' : i===2 ? 'API Handshake verified' : 'File successfully extracted'}</p>
                                    <p className="text-xs text-slate-400 mt-1">{i * 2} hours ago</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* AI Report Output Modal */}
            {showReportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-fade-in border-t-4 border-brand-500">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-start">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                    <FiActivity className="text-brand-500" /> Executive AI Report
                                </h3>
                                <p className="text-xs text-slate-500 mt-1">Based on recent workspace activities & milestones.</p>
                            </div>
                            <button onClick={() => setShowReportModal(false)} className="text-slate-400 hover:text-slate-600 leading-none">&times;</button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
                            {aiReportLoading ? (
                                <div className="py-12 flex flex-col items-center justify-center text-slate-500 space-y-4">
                                    <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
                                    <p className="font-medium animate-pulse">Generating your customized intel report...</p>
                                </div>
                            ) : (
                                <div className="prose prose-sm md:prose-base max-w-none text-slate-700 whitespace-pre-wrap">
                                    {aiReport}
                                </div>
                            )}
                        </div>

                        <div className="p-4 border-t border-slate-100 bg-white flex justify-end">
                            <button 
                                onClick={() => setShowReportModal(false)}
                                className="px-5 py-2.5 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 font-medium"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardHome;
