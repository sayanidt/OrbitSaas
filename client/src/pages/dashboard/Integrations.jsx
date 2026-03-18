import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { FiKey, FiGlobe, FiTrash2, FiCopy, FiSlack, FiHardDrive, FiActivity } from 'react-icons/fi';

const Integrations = () => {
    const { token } = useAuth();
    const [apiKeys, setApiKeys] = useState([]);
    const [webhooks, setWebhooks] = useState([]);
    
    // Forms
    const [newKeyName, setNewKeyName] = useState('');
    const [webhookForm, setWebhookForm] = useState({ name: '', url: '', eventTypes: ['task.created'] });
    
    // File Extraction State
    const [extracting, setExtracting] = useState(false);

    const fetchIntegrations = async () => {
        try {
            const [keysRes, webhooksRes] = await Promise.all([
                axios.get('/api/integrations/keys'),
                axios.get('/api/integrations/webhooks')
            ]);
            setApiKeys(keysRes.data);
            setWebhooks(webhooksRes.data);
        } catch (error) {
            console.error('Error fetching integrations', error);
        }
    };

    useEffect(() => {
        fetchIntegrations();
    }, []);

    // Create API Key
    const handleCreateKey = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('/api/integrations/keys', { name: newKeyName });
            setApiKeys([res.data, ...apiKeys]);
            setNewKeyName('');
            alert('API Key Generated! Make sure to copy it now, it will not be fully visible again.');
        } catch (err) {
            alert('Error generating API key');
        }
    };

    const handleRevokeKey = async (id) => {
        if(!window.confirm('Revoke this API Key immediately? Systems relying on it will fail.')) return;
        try {
            await axios.delete(`/api/integrations/keys/${id}`);
            setApiKeys(apiKeys.filter(k => k._id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    // Create Webhook
    const handleCreateWebhook = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('/api/integrations/webhooks', webhookForm);
            setWebhooks([res.data, ...webhooks]);
            setWebhookForm({ name: '', url: '', eventTypes: ['task.created'] });
        } catch (err) {
            alert('Error creating webhook');
        }
    };

    const handleDeleteWebhook = async (id) => {
        if(!window.confirm('Delete this Webhook endpoint?')) return;
        try {
            await axios.delete(`/api/integrations/webhooks/${id}`);
            setWebhooks(webhooks.filter(w => w._id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        alert('Copied to clipboard');
    };

    const handleFileExtract = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);
        
        try {
            setExtracting(true);
            const uploadRes = await axios.post('/api/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert(`File extracted remotely onto OrbitSaaS successfully!\nPreview URL: ${uploadRes.data.file.url}`);
        } catch (error) {
            alert('File Extraction failed');
        } finally {
            setExtracting(false);
            // Reset the input value so the exact same file can be chosen again if needed
            e.target.value = '';
        }
    };

    return (
        <div className="space-y-8 fade-in h-full overflow-y-auto pb-12">
            <div>
                <h2 className="text-2xl font-bold text-slate-800">API & Integrations</h2>
                <p className="text-slate-500 mt-1">Connect your Workspace data via Webhooks, Tokens, and Native Integrations.</p>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Custom API Keys */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><FiKey className="w-6 h-6" /></div>
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">Public API Keys</h3>
                            <p className="text-sm text-slate-500">Programmatic access via HTTP Headers <code className="bg-slate-100 px-1 rounded text-pink-600">x-api-key</code>.</p>
                        </div>
                    </div>

                    <form onSubmit={handleCreateKey} className="flex gap-2 mb-6">
                        <input required type="text" value={newKeyName} onChange={e => setNewKeyName(e.target.value)} placeholder="e.g. Zapier Production Key" className="flex-1 p-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                        <button type="submit" className="px-4 py-2 bg-slate-900 text-white font-semibold rounded-lg hover:bg-slate-800 text-sm whitespace-nowrap">Generate Key</button>
                    </form>

                    <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                        {apiKeys.length === 0 ? <p className="text-sm text-center text-slate-400 py-4 italic">No active API Keys.</p> : 
                            apiKeys.map(key => (
                                <div key={key._id} className="p-4 border border-slate-100 bg-slate-50 rounded-xl relative group">
                                    <h4 className="font-bold text-sm text-slate-700">{key.name}</h4>
                                    <div className="flex items-center gap-2 mt-2">
                                        <code className="flex-1 truncate text-xs bg-white border border-slate-200 p-1.5 rounded">{key.key}</code>
                                        <button onClick={() => copyToClipboard(key.key)} className="p-1.5 bg-white border border-slate-200 rounded text-slate-500 hover:text-indigo-600 hover:border-indigo-200 transition-colors"><FiCopy /></button>
                                    </div>
                                    <p className="text-xs text-slate-400 mt-2">Created: {new Date(key.createdAt).toLocaleDateString()} &middot; Last used: {key.lastUsedAt ? new Date(key.lastUsedAt).toLocaleDateString() : 'Never'}</p>
                                    <button onClick={() => handleRevokeKey(key._id)} className="absolute top-4 right-4 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><FiTrash2 /></button>
                                </div>
                            ))
                        }
                    </div>
                </div>

                {/* Webhooks */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><FiGlobe className="w-6 h-6" /></div>
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">Webhooks</h3>
                            <p className="text-sm text-slate-500">Send real-time alerts externally when data in OrbitSaaS changes.</p>
                        </div>
                    </div>

                    <form onSubmit={handleCreateWebhook} className="space-y-3 mb-6 bg-slate-50 p-4 border border-slate-100 rounded-xl">
                        <input required type="text" value={webhookForm.name} onChange={e => setWebhookForm({...webhookForm, name: e.target.value})} placeholder="Webhook Name (e.g. Notification Bot)" className="w-full p-2 border border-slate-300 rounded-lg text-sm" />
                        <input required type="url" value={webhookForm.url} onChange={e => setWebhookForm({...webhookForm, url: e.target.value})} placeholder="https://external-service.com/webhook" className="w-full p-2 border border-slate-300 rounded-lg text-sm" />
                        <div className="flex items-center gap-2">
                            <select value={webhookForm.eventTypes[0]} onChange={e => setWebhookForm({...webhookForm, eventTypes: [e.target.value]})} className="flex-1 p-2 border border-slate-300 rounded-lg text-sm bg-white">
                                <option value="task.created">Task Created</option>
                                <option value="project.created">Project Created</option>
                                <option value="user.invited">User Invited (Team Check)</option>
                            </select>
                            <button type="submit" className="px-4 py-2 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 text-sm whitespace-nowrap">Add Webhook</button>
                        </div>
                    </form>

                    <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                        {webhooks.length === 0 ? <p className="text-sm text-center text-slate-400 py-4 italic">No Active Webhooks configuration.</p> : 
                            webhooks.map(wh => (
                                <div key={wh._id} className="p-4 border border-emerald-100 bg-emerald-50/30 rounded-xl flex items-start justify-between group transition-colors hover:bg-emerald-50/80">
                                    <div>
                                        <h4 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                                            {wh.name}
                                            <span className="bg-emerald-100 text-emerald-700 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full">{wh.eventTypes[0]}</span>
                                        </h4>
                                        <p className="text-xs text-slate-500 mt-1 truncate max-w-[250px]">{wh.url}</p>
                                    </div>
                                    <button onClick={() => handleDeleteWebhook(wh._id)} className="text-slate-400 hover:text-red-500 opacity-20 group-hover:opacity-100 transition-opacity p-2"><FiTrash2 /></button>
                                </div>
                            ))
                        }
                    </div>
                </div>
            </div>

            {/* Native Supported 1-Click Apps */}
            <div className="mt-8">
                <h3 className="text-xl font-bold text-slate-800 mb-4">Native App Integrations</h3>
                <p className="text-sm text-slate-500 mb-6 font-medium bg-blue-50 text-blue-800 p-3 rounded-xl border border-blue-100 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                    Click on any of the integrations below to extract a file locally from your system to cloud storage!
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="relative bg-white p-6 border-2 border-slate-100 rounded-2xl flex items-center gap-4 hover:border-slate-300 transition-all cursor-pointer group shadow-sm hover:shadow-md">
                        <div className="w-12 h-12 bg-white flex items-center border border-slate-100 justify-center rounded-xl shadow-sm"><FiSlack className="w-6 h-6 text-purple-600" /></div>
                        <div className="flex-1">
                            <h4 className="font-bold text-slate-800 uppercase tracking-tight">Slack</h4>
                            <p className="text-xs text-slate-500 group-hover:text-brand-600 transition-colors">{extracting ? 'Extracting...' : 'Extract File from Slack'}</p>
                        </div>
                        <input type="file" onChange={handleFileExtract} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" title="Extract File" disabled={extracting}/>
                    </div>
                    
                    <div className="relative bg-white p-6 border-2 border-slate-100 rounded-2xl flex items-center gap-4 hover:border-slate-300 transition-all cursor-pointer group shadow-sm hover:shadow-md">
                        <div className="w-12 h-12 bg-white flex items-center border border-slate-100 justify-center rounded-xl shadow-sm"><FiActivity className="w-6 h-6 text-orange-500" /></div>
                        <div className="flex-1">
                            <h4 className="font-bold text-slate-800 uppercase tracking-tight">Zapier</h4>
                            <p className="text-xs text-slate-500 group-hover:text-brand-600 transition-colors">{extracting ? 'Extracting...' : 'Trigger File Sync'}</p>
                        </div>
                        <input type="file" onChange={handleFileExtract} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" title="Extract File" disabled={extracting}/>
                    </div>

                    <div className="relative bg-white p-6 border-2 border-slate-100 rounded-2xl flex items-center gap-4 hover:border-slate-300 transition-all cursor-pointer group shadow-sm hover:shadow-md">
                        <div className="w-12 h-12 bg-white flex items-center border border-slate-100 justify-center rounded-xl shadow-sm"><FiHardDrive className="w-6 h-6 text-blue-500" /></div>
                        <div className="flex-1">
                            <h4 className="font-bold text-slate-800 uppercase tracking-tight">Google Drive</h4>
                            <p className="text-xs text-slate-500 group-hover:text-brand-600 transition-colors">{extracting ? 'Extracting...' : 'Extract Doc natively'}</p>
                        </div>
                        <input type="file" onChange={handleFileExtract} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" title="Extract File" disabled={extracting}/>
                    </div>
                </div>
            </div>

        </div>
    );
};

export default Integrations;
