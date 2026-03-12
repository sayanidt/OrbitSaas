import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link, Outlet } from 'react-router-dom';
import { FiHome, FiUsers, FiSettings, FiLogOut, FiBriefcase } from 'react-icons/fi';

const DashboardLayout = () => {
    const { user, logout } = useAuth();

    const navigation = [
        { name: 'Dashboard overview', href: '/dashboard', icon: FiHome, current: true, roles: ['Super Admin', 'Tenant Admin', 'User'] },
        { name: 'Tenants', href: '/dashboard/tenants', icon: FiBriefcase, current: false, roles: ['Super Admin'] },
        { name: 'Users', href: '/dashboard/users', icon: FiUsers, current: false, roles: ['Super Admin', 'Tenant Admin'] },
        { name: 'Settings', href: '/dashboard/settings', icon: FiSettings, current: false, roles: ['Super Admin', 'Tenant Admin', 'User'] },
    ];

    const allowedNav = navigation.filter(item => item.roles.includes(user?.role));

    return (
        <div className="flex h-screen bg-slate-50">
            {/* Sidebar */}
            <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shadow-2xl z-20">
                <div>
                    <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-900/50">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center text-white mr-3 shadow-lg shadow-brand-500/20">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </div>
                        <span className="text-white text-lg font-bold tracking-tight">OrbitSaaS</span>
                    </div>
                    <div className="p-4 space-y-1">
                        <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Main Menu</p>
                        {allowedNav.map((item) => (
                            <Link
                                key={item.name}
                                to={item.href}
                                className="flex items-center px-3 py-2.5 text-sm font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 group transition-all"
                            >
                                <item.icon className="mr-3 h-5 w-5 text-slate-500 group-hover:text-brand-400 transition-colors" />
                                {item.name}
                            </Link>
                        ))}
                    </div>
                </div>

                {/* User Card */}
                <div className="p-4 border-t border-slate-800 bg-slate-900/50">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold ring-2 ring-brand-500/30">
                            {user?.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                            <p className="text-xs text-slate-400 truncate">{user?.role}</p>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-slate-700 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-red-500 hover:border-red-500 transition-all shadow-sm"
                    >
                        <FiLogOut />
                        Sign Out
                    </button>
                </div>
            </div>

            {/* Main Content Pane */}
            <div className="flex-1 flex flex-col overflow-hidden relative">
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm z-10">
                    <h1 className="text-xl font-semibold text-slate-800">Workspace Dashboard</h1>
                    <div className="flex items-center gap-4">
                        <div className="px-3 py-1 rounded-full bg-brand-50 text-brand-600 text-xs font-bold ring-1 ring-brand-200 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span>
                            System Online
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50/50 p-8">
                    <div className="max-w-7xl mx-auto animate-fade-in">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
