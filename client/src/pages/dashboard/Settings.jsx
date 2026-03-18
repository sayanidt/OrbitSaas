import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const TenantSettings = () => {
    const { user, token } = useAuth();
    const [tenant, setTenant] = useState({
        name: '',
        domain: '',
        profile: { description: '', contactEmail: '' },
        branding: { logo: '', primaryColor: '#4f46e5' },
        settings: { timezone: 'UTC', language: 'en' },
        customization: {
            theme: { primaryColor: '#4f46e5', secondaryColor: '#10b981', fontFamily: 'Inter', borderRadius: '0.375rem' },
            customFields: { tasks: [], projects: [] },
            workflows: { taskStages: [] }
        }
    });
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTenant = async () => {
            try {
                // Determine which workspace is active
                const res = await axios.get(`/api/tenants/${user.tenantId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.data) {
                    setTenant({
                        name: res.data.name || '',
                        domain: res.data.domain || '',
                        profile: res.data.profile || { description: '', contactEmail: '' },
                        branding: res.data.branding || { logo: '', primaryColor: '#4f46e5' },
                        settings: res.data.settings || { timezone: 'UTC', language: 'en' },
                        customization: res.data.customization || {
                            theme: { primaryColor: '#4f46e5', secondaryColor: '#10b981', fontFamily: 'Inter', borderRadius: '0.375rem' },
                            customFields: { tasks: [], projects: [] },
                            workflows: { taskStages: [] }
                        }
                    });
                }
            } catch (error) {
                setMessage('Error loading settings.');
            } finally {
                setLoading(false);
            }
        };

        if (user?.tenantId) fetchTenant();
    }, [user, token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('Saving...');
        try {
            await axios.put(`/api/tenants/${user.tenantId}`, tenant, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessage('Settings successfully updated!');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('Failed to update settings.');
        }
    };

    if (loading) return <div className="text-center p-8">Loading settings...</div>;

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Workspace Settings</h2>

            {message && (
                <div className={`p-4 mb-6 rounded-lg font-medium text-sm ${message.includes('Error') || message.includes('Failed') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                    {message}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* General Info */}
                <div>
                    <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">General Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Company/Workspace Name</label>
                            <input required type="text" value={tenant.name} onChange={(e) => setTenant({...tenant, name: e.target.value})} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Custom Workspace Domain</label>
                            <div className="flex">
                                <input disabled type="text" value={tenant.domain} className="w-full p-2.5 bg-slate-100 border border-slate-300 rounded-l-lg text-slate-500" />
                                <span className="inline-flex items-center px-3 rounded-r-lg border border-l-0 border-slate-300 bg-slate-50 text-slate-500 text-sm">.orbitsaas.com</span>
                            </div>
                            <p className="text-xs text-slate-400 mt-1">Domains cannot be changed manually after registration.</p>
                        </div>
                    </div>
                </div>

                {/* Profile Details */}
                <div>
                    <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">Profile Details</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Contact Email</label>
                            <input type="email" value={tenant.profile.contactEmail} onChange={(e) => setTenant({...tenant, profile: {...tenant.profile, contactEmail: e.target.value}})} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Workspace Description</label>
                            <textarea rows="3" value={tenant.profile.description} onChange={(e) => setTenant({...tenant, profile: {...tenant.profile, description: e.target.value}})} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500"></textarea>
                        </div>
                    </div>
                </div>

                {/* Branding */}
                <div>
                    <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">Branding & Identity</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Logo URL</label>
                            <input type="text" placeholder="https://..." value={tenant.branding.logo} onChange={(e) => setTenant({...tenant, branding: {...tenant.branding, logo: e.target.value}})} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500" />
                            {tenant.branding.logo && <img src={tenant.branding.logo} alt="Logo preview" className="mt-3 h-12 object-contain" />}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Primary Color</label>
                            <div className="flex items-center gap-3">
                                <input type="color" value={tenant.branding.primaryColor} onChange={(e) => setTenant({...tenant, branding: {...tenant.branding, primaryColor: e.target.value}})} className="h-10 w-20 cursor-pointer rounded border border-slate-300" />
                                <span className="text-sm font-mono text-slate-500">{tenant.branding.primaryColor}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Localization */}
                <div>
                    <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">Localization Preferences</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Timezone</label>
                            <select value={tenant.settings.timezone} onChange={(e) => setTenant({...tenant, settings: {...tenant.settings, timezone: e.target.value}})} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500">
                                <option value="UTC">UTC (Universal)</option>
                                <option value="America/New_York">EST (New York)</option>
                                <option value="America/Los_Angeles">PST (Los Angeles)</option>
                                <option value="Europe/London">GMT (London)</option>
                                <option value="Asia/Tokyo">JST (Tokyo)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Language</label>
                            <select value={tenant.settings.language} onChange={(e) => setTenant({...tenant, settings: {...tenant.settings, language: e.target.value}})} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500">
                                <option value="en">English (US)</option>
                                <option value="fr">French</option>
                                <option value="es">Spanish</option>
                                <option value="de">German</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Custom Themes */}
                <div>
                    <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">Custom Themes & Branding</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Theme Primary Color</label>
                            <input type="color" value={tenant.customization?.theme?.primaryColor || '#4f46e5'} onChange={(e) => setTenant({...tenant, customization: {...tenant.customization, theme: {...tenant.customization?.theme, primaryColor: e.target.value}}})} className="h-10 w-20 cursor-pointer rounded border border-slate-300" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Theme Secondary Color</label>
                            <input type="color" value={tenant.customization?.theme?.secondaryColor || '#10b981'} onChange={(e) => setTenant({...tenant, customization: {...tenant.customization, theme: {...tenant.customization?.theme, secondaryColor: e.target.value}}})} className="h-10 w-20 cursor-pointer rounded border border-slate-300" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Font Family</label>
                            <select value={tenant.customization?.theme?.fontFamily || 'Inter'} onChange={(e) => setTenant({...tenant, customization: {...tenant.customization, theme: {...tenant.customization?.theme, fontFamily: e.target.value}}})} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg">
                                <option value="Inter">Inter</option>
                                <option value="Roboto">Roboto</option>
                                <option value="Open Sans">Open Sans</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Border Radius</label>
                            <select value={tenant.customization?.theme?.borderRadius || '0.375rem'} onChange={(e) => setTenant({...tenant, customization: {...tenant.customization, theme: {...tenant.customization?.theme, borderRadius: e.target.value}}})} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg">
                                <option value="0rem">None</option>
                                <option value="0.25rem">Small</option>
                                <option value="0.375rem">Medium</option>
                                <option value="0.5rem">Large</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Custom Fields */}
                <div>
                    <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">Custom Fields (Tasks)</h3>
                    <div className="space-y-3">
                        {tenant.customization?.customFields?.tasks?.map((field, index) => (
                            <div key={index} className="flex gap-4 items-center bg-slate-50 p-3 rounded-lg border border-slate-200">
                                <input type="text" placeholder="Field Name" value={field.fieldName} onChange={(e) => {
                                    const newTasks = [...tenant.customization.customFields.tasks];
                                    newTasks[index].fieldName = e.target.value;
                                    setTenant({...tenant, customization: {...tenant.customization, customFields: {...tenant.customization.customFields, tasks: newTasks}}});
                                }} className="flex-1 p-2 border border-slate-300 rounded focus:ring-2 focus:ring-brand-500" />
                                <select value={field.fieldType} onChange={(e) => {
                                    const newTasks = [...tenant.customization.customFields.tasks];
                                    newTasks[index].fieldType = e.target.value;
                                    setTenant({...tenant, customization: {...tenant.customization, customFields: {...tenant.customization.customFields, tasks: newTasks}}});
                                }} className="p-2 border border-slate-300 rounded bg-white focus:ring-2 focus:ring-brand-500">
                                    <option value="text">Text</option>
                                    <option value="number">Number</option>
                                    <option value="date">Date</option>
                                    <option value="boolean">Boolean</option>
                                </select>
                                <button type="button" onClick={() => {
                                    const newTasks = tenant.customization.customFields.tasks.filter((_, i) => i !== index);
                                    setTenant({...tenant, customization: {...tenant.customization, customFields: {...tenant.customization.customFields, tasks: newTasks}}});
                                }} className="px-3 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded font-medium text-sm">Remove</button>
                            </div>
                        ))}
                        <button type="button" onClick={() => {
                            const newTasks = [...(tenant.customization?.customFields?.tasks || []), { fieldName: '', fieldType: 'text', isRequired: false }];
                            setTenant({...tenant, customization: {...tenant.customization, customFields: {...tenant.customization?.customFields, tasks: newTasks}}});
                        }} className="px-4 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded font-medium text-sm border border-slate-300">
                            + Add Custom Task Field
                        </button>
                    </div>
                </div>

                {/* Custom Workflows */}
                <div>
                    <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">Custom Workflows (Task Stages)</h3>
                    <div className="space-y-3">
                        {tenant.customization?.workflows?.taskStages?.map((stage, index) => (
                            <div key={index} className="flex gap-4 items-center bg-slate-50 p-3 rounded-lg border border-slate-200">
                                <span className="font-mono text-slate-400 font-bold">{index + 1}.</span>
                                <input type="text" placeholder="Stage Name" value={stage.name} onChange={(e) => {
                                    const newStages = [...tenant.customization.workflows.taskStages];
                                    newStages[index].name = e.target.value;
                                    setTenant({...tenant, customization: {...tenant.customization, workflows: {...tenant.customization.workflows, taskStages: newStages}}});
                                }} className="flex-1 p-2 border border-slate-300 rounded focus:ring-2 focus:ring-brand-500" />
                                <input type="color" value={stage.color || '#6b7280'} onChange={(e) => {
                                    const newStages = [...tenant.customization.workflows.taskStages];
                                    newStages[index].color = e.target.value;
                                    setTenant({...tenant, customization: {...tenant.customization, workflows: {...tenant.customization.workflows, taskStages: newStages}}});
                                }} className="h-10 w-16 cursor-pointer rounded border border-slate-300" />
                                <button type="button" onClick={() => {
                                    const newStages = tenant.customization.workflows.taskStages.filter((_, i) => i !== index);
                                    setTenant({...tenant, customization: {...tenant.customization, workflows: {...tenant.customization.workflows, taskStages: newStages}}});
                                }} className="px-3 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded font-medium text-sm">Remove</button>
                            </div>
                        ))}
                        <button type="button" onClick={() => {
                            const newStages = [...(tenant.customization?.workflows?.taskStages || []), { name: 'New Stage', color: '#6b7280', order: tenant.customization?.workflows?.taskStages?.length + 1 || 1 }];
                            setTenant({...tenant, customization: {...tenant.customization, workflows: {...tenant.customization?.workflows, taskStages: newStages}}});
                        }} className="px-4 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded font-medium text-sm border border-slate-300">
                            + Add Workflow Stage
                        </button>
                    </div>
                </div>

                <div className="pt-4 border-t flex justify-end">
                    <button type="submit" disabled={user?.role !== 'Tenant Admin' && user?.role !== 'Super Admin'} className="px-6 py-2.5 bg-brand-600 text-white font-bold rounded-lg hover:bg-brand-700 disabled:opacity-50 shadow-md">
                        Save Tenant Settings
                    </button>
                </div>
            </form>
        </div>
    );
};

export default TenantSettings;
