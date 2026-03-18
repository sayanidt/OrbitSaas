import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const AuditLogs = () => {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { token } = useAuth();

    useEffect(() => {
        const fetchActivities = async () => {
            try {
                const res = await fetch('/api/activities', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.message || 'Failed to retrieve logs');
                setActivities(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchActivities();
    }, [token]);

    if (loading) return <div className="p-8 text-center text-slate-500">Loading audit logs...</div>;

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                <h2 className="text-2xl font-bold text-slate-800">Security Audit Logs</h2>
                <p className="text-sm text-slate-500 mt-1">Review system and user activity tracking across the tenant.</p>
            </div>

            {error && <div className="p-4 bg-red-50 text-red-600 m-4 rounded-lg">{error}</div>}

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold">
                        <tr>
                            <th className="px-6 py-4 border-b border-slate-200">Action</th>
                            <th className="px-6 py-4 border-b border-slate-200">Module</th>
                            <th className="px-6 py-4 border-b border-slate-200">Description</th>
                            <th className="px-6 py-4 border-b border-slate-200">Performed By</th>
                            <th className="px-6 py-4 border-b border-slate-200">Date/Time</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {activities.map((log) => (
                            <tr key={log._id} className="hover:bg-slate-50/80 transition-colors">
                                <td className="px-6 py-4">
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                                        {log.action}
                                    </span>
                                </td>
                                <td className="px-6 py-4 font-medium text-slate-700">{log.module}</td>
                                <td className="px-6 py-4 text-slate-600 max-w-xs truncate">{log.description || '-'}</td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500">
                                            {log.performedBy?.name?.charAt(0) || '?'}
                                        </div>
                                        <span className="text-slate-700">{log.performedBy?.name || 'Unknown User'}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-slate-500 text-xs">
                                    {new Date(log.createdAt).toLocaleString()}
                                </td>
                            </tr>
                        ))}
                        {activities.length === 0 && (
                            <tr>
                                <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                                    No activity logs found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AuditLogs;
