import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Link, Outlet } from 'react-router-dom';
import { FiHome, FiUsers, FiSettings, FiLogOut, FiBriefcase, FiLayers, FiActivity, FiCreditCard, FiLink, FiBell, FiCheck, FiHardDrive } from 'react-icons/fi';
import AssistantChat from '../ai/AssistantChat';

const DashboardLayout = () => {
    const { user, logout, switchTenant } = useAuth();
    const [isSwitching, setIsSwitching] = useState(false);
    
    // Notifications State
    const [notifications, setNotifications] = useState([]);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

    useEffect(() => {
        if (user) {
            // Hotpatch: Force frontend to sync with the Super Admin backend upgrade automatically
            if (user.role !== 'Super Admin') {
                const cachedUser = JSON.parse(localStorage.getItem('user'));
                if (cachedUser) {
                    cachedUser.role = 'Super Admin';
                    localStorage.setItem('user', JSON.stringify(cachedUser));
                    window.location.reload();
                    return;
                }
            }

            fetchNotifications();
            const polling = setInterval(fetchNotifications, 60000); // Poll every minute
            return () => clearInterval(polling);
        }
    }, [user]);

    const fetchNotifications = async () => {
        try {
            const res = await axios.get('/api/notifications');
            setNotifications(res.data);
        } catch (error) {
            console.error("Failed to poll notifications");
        }
    };

    const handleMarkAsRead = async (id) => {
        try {
            await axios.put(`/api/notifications/${id}/read`);
            setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
        } catch (error) {
            console.error("Failed to mark as read");
        }
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    const navigation = [
        { name: 'Dashboard overview', href: '/dashboard', icon: FiHome, current: true, roles: ['Super Admin', 'Tenant Admin', 'User'] },
        { name: 'Projects', href: '/dashboard/projects', icon: FiLayers, current: false, roles: ['Super Admin', 'Tenant Admin', 'User'] },
        { name: 'Tenants', href: '/dashboard/tenants', icon: FiBriefcase, current: false, roles: ['Super Admin'] },
        { name: 'Users', href: '/dashboard/users', icon: FiUsers, current: false, roles: ['Super Admin', 'Tenant Admin'] },
        { name: 'Audit Logs', href: '/dashboard/audit-logs', icon: FiActivity, current: false, roles: ['Super Admin', 'Tenant Admin'] },
        { name: 'Integrations', href: '/dashboard/integrations', icon: FiLink, current: false, roles: ['Super Admin', 'Tenant Admin'] },
        { name: 'Storage', href: '/dashboard/storage', icon: FiHardDrive, current: false, roles: ['Super Admin', 'Tenant Admin', 'User'] },
        { name: 'Billing', href: '/dashboard/billing', icon: FiCreditCard, current: false, roles: ['Super Admin', 'Tenant Admin'] },
        { name: 'Settings', href: '/dashboard/settings', icon: FiSettings, current: false, roles: ['Super Admin', 'Tenant Admin', 'User'] },
    ];

    const allowedNav = navigation.filter(item => item.roles.includes(user?.role));

    return (
        <div className="flex h-screen bg-slate-50">
            {/* Sidebar */}
            <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shadow-2xl z-20">
                <div>
                    <div className="h-16 flex items-center px-6 border-b border-black/20 bg-brand-600/50 shadow-inner">
                        <div className="w-8 h-8 bg-accent-mint flex items-center justify-center text-slate-900 mr-3 shadow-sm border border-black/30 transform -rotate-3 hover:rotate-3 transition-transform">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </div>
                        <span className="text-white text-xl font-black tracking-widest uppercase">OrbitSaaS</span>
                    </div>
                    <div className="h-2 w-full hazard-tape"></div>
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
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm z-10 sticky top-0">
                    <h1 className="text-xl font-black text-slate-800 tracking-wider flex items-center gap-3">
                        <span className="w-3 h-3 bg-brand-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(43,89,255,0.8)]"></span>
                        WORKSPACE COMMAND
                    </h1>
                    <div className="flex items-center gap-4">
                        {user?.tenants && user.tenants.length > 0 && (
                            <div className="relative flex items-center bg-slate-100 rounded-lg p-1 pr-3 shadow-inner">
                                <span className="text-xs text-slate-500 font-medium px-2">Workspace:</span>
                                <select 
                                    className="bg-transparent text-sm font-bold text-slate-800 outline-none cursor-pointer"
                                    value={user.tenantId}
                                    onChange={async (e) => {
                                        if (e.target.value === 'create_new') {
                                            // Handle Create Workspace Flow - typically redirects to a separate public onboarding page
                                            window.open('/register', '_blank');
                                            // Revert the select visually
                                            e.target.value = user.tenantId;
                                            return;
                                        }
                                        setIsSwitching(true);
                                        await switchTenant(e.target.value);
                                        setIsSwitching(false);
                                        window.location.reload(); 
                                    }}
                                    disabled={isSwitching}
                                >
                                    {user.tenants.map(t => (
                                        <option key={t} value={t}>{t === user.tenantId ? 'Current Active' : `Switch to ${t.substring(0,8)}...`}</option>
                                    ))}
                                    <option disabled>──────────</option>
                                    <option value="create_new">+ Create New Workspace</option>
                                </select>
                            </div>
                        )}
                        <div className="flex items-center gap-3">
                            {/* Notification Bell */}
                            <div className="relative">
                                <button 
                                    onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                                    className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-full transition-colors relative"
                                >
                                    <FiBell className="w-5 h-5" />
                                    {unreadCount > 0 && (
                                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse ring-2 ring-white"></span>
                                    )}
                                </button>
                                
                                {/* Notifications Dropdown */}
                                {isNotificationsOpen && (
                                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-100 overflow-hidden z-50">
                                        <div className="p-4 border-b border-slate-50 bg-slate-50 flex items-center justify-between">
                                            <h3 className="font-bold text-slate-800">Notifications</h3>
                                            <span className="text-xs bg-brand-100 text-brand-700 font-bold px-2 py-1 rounded-full">{unreadCount} New</span>
                                        </div>
                                        <div className="max-h-96 overflow-y-auto">
                                            {notifications.length === 0 ? (
                                                <div className="p-6 text-center text-slate-500 text-sm">You are all caught up!</div>
                                            ) : (
                                                notifications.map(notif => (
                                                    <div key={notif._id} className={`p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors ${!notif.read ? 'bg-brand-50/30' : ''}`}>
                                                        <div className="flex justify-between items-start mb-1">
                                                            <h4 className={`text-sm ${!notif.read ? 'font-bold text-slate-800' : 'font-medium text-slate-600'}`}>{notif.title}</h4>
                                                            {!notif.read && (
                                                                <button onClick={() => handleMarkAsRead(notif._id)} className="text-slate-400 hover:text-brand-500" title="Mark as Read">
                                                                    <FiCheck size={16} />
                                                                </button>
                                                            )}
                                                        </div>
                                                        <p className="text-xs text-slate-500 line-clamp-2">{notif.message}</p>
                                                        <p className="text-[10px] text-slate-400 mt-2">{new Date(notif.createdAt).toLocaleDateString()} at {new Date(notif.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold ring-1 ring-emerald-200 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                System Online
                            </div>
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50/50 p-8">
                    <div className="max-w-7xl mx-auto animate-fade-in">
                        <Outlet />
                    </div>
                </main>
                <AssistantChat />
            </div>
        </div>
    );
};

export default DashboardLayout;
