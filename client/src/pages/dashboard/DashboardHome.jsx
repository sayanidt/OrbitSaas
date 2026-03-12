import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { FiTrendingUp, FiUsers, FiHardDrive, FiActivity } from 'react-icons/fi';

const DashboardHome = () => {
    const { user } = useAuth();

    const stats = [
        { title: 'Total Users', value: '1,248', change: '+12%', icon: FiUsers, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { title: 'Active Storage', value: '45.2 GB', change: '+5%', icon: FiHardDrive, color: 'text-brand-500', bg: 'bg-brand-500/10' },
        { title: 'System Load', value: '23%', change: '-2%', icon: FiActivity, color: 'text-purple-500', bg: 'bg-purple-500/10' },
        { title: 'Revenue (MRR)', value: '$12,400', change: '+18%', icon: FiTrendingUp, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    ];

    return (
        <div className="space-y-8 fade-in">

            <div className="flex flex-col md:flex-row md:items-center justify-between bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Welcome back, {user?.name.split(' ')[0]}</h2>
                    <p className="text-slate-500 mt-1">Here's what's happening in your workspace today.</p>
                </div>
                <div className="mt-4 md:mt-0 flex gap-3">
                    <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition shadow-sm">
                        Export Data
                    </button>
                    <button className="px-4 py-2 bg-brand-600 border border-transparent text-white font-medium rounded-xl hover:bg-brand-500 transition shadow-sm shadow-brand-500/20">
                        Create Report
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group cursor-pointer relative overflow-hidden">

                        <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-slate-50 opacity-0 group-hover:opacity-100 transition-opacity transform scale-50 group-hover:scale-100 duration-500 z-0"></div>

                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                                    <stat.icon size={24} />
                                </div>
                                <span className={`text-sm font-bold ${stat.change.startsWith('+') ? 'text-brand-600' : 'text-red-500'}`}>
                                    {stat.change}
                                </span>
                            </div>

                            <h3 className="text-slate-500 text-sm font-medium">{stat.title}</h3>
                            <p className="text-3xl font-extrabold text-slate-800 tracking-tight mt-1 group-hover:text-brand-600 transition-colors">
                                {stat.value}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-6 shadow-sm min-h-[400px]">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <svg className="w-5 h-5 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                        Usage Analytics
                    </h3>
                    <div className="flex items-center justify-center h-64 border-2 border-dashed border-slate-100 rounded-xl bg-slate-50 text-slate-400">
                        Chart placeholder - Integrates with Chart.js later.
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <svg className="w-5 h-5 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                        Recent Activity
                    </h3>
                    <div className="space-y-6">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="flex gap-4">
                                <div className="w-2 h-2 mt-2 rounded-full bg-brand-500 shrink-0 shadow shadow-brand-500/50"></div>
                                <div>
                                    <p className="text-sm text-slate-700 font-medium">New user registered in workspace</p>
                                    <p className="text-xs text-slate-400 mt-1">{i * 2} hours ago</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardHome;
