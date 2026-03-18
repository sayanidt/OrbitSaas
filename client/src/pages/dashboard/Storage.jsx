import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { FiUploadCloud, FiFile, FiTrash2, FiImage, FiFileText } from 'react-icons/fi';

const Storage = () => {
    const [files, setFiles] = useState([]);
    const [usage, setUsage] = useState({ usedBytes: 0, limitBytes: 1 });
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    const fetchStorageData = async () => {
        try {
            const res = await axios.get('/api/upload');
            setFiles(res.data.files);
            setUsage(res.data.usage);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load storage data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStorageData();
    }, []);

    const handleUpload = async (event) => {
        const selectedFile = event.target.files[0];
        if (!selectedFile) return;

        const formData = new FormData();
        formData.append('file', selectedFile);

        setUploading(true);
        setError('');
        try {
            await axios.post('/api/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            fetchStorageData();
        } catch (err) {
            setError(err.response?.data?.message || 'Upload failed');
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to permanently delete this file?')) return;
        try {
            await axios.delete(`/api/upload/${id}`);
            fetchStorageData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete file');
        }
    };

    const formatBytes = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const usagePercentage = Math.min(100, (usage.usedBytes / usage.limitBytes) * 100);

    if (loading) return <div className="p-8 text-center text-slate-500">Loading vault...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Storage Vault 📁</h2>
                    <p className="text-sm text-slate-500 mt-1">Manage all your workspace files, documents, and media.</p>
                </div>
                <div>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleUpload} 
                        className="hidden" 
                    />
                    <button 
                        onClick={() => fileInputRef.current.click()}
                        disabled={uploading}
                        className="px-4 py-2 bg-brand-600 text-white font-semibold rounded-lg hover:bg-brand-700 shadow-md transition-colors flex items-center gap-2 disabled:opacity-50"
                    >
                        <FiUploadCloud /> {uploading ? 'Uploading...' : 'Upload File'}
                    </button>
                </div>
            </div>

            {error && <div className="p-4 bg-red-50 text-red-600 rounded-lg">{error}</div>}

            {/* Storage Limit Bar */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-end mb-2">
                    <div>
                        <h4 className="font-bold text-slate-800">Tenant Capacity</h4>
                        <p className="text-xs text-slate-500">Local Disk / Cloudinary</p>
                    </div>
                    <div className="text-right">
                        <span className="font-bold text-brand-600">{formatBytes(usage.usedBytes)}</span>
                        <span className="text-slate-400 text-sm"> / {formatBytes(usage.limitBytes)}</span>
                    </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3">
                    <div 
                        className={`h-3 rounded-full transition-all duration-500 ${usagePercentage > 90 ? 'bg-red-500' : 'bg-brand-500'}`} 
                        style={{ width: `${usagePercentage}%` }}
                    ></div>
                </div>
            </div>

            {/* File Gallery */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {files.length === 0 ? (
                    <div className="col-span-full p-8 text-center text-slate-500 bg-white rounded-2xl border border-dashed border-slate-300">
                        No files in your vault yet. Upload a document to get started!
                    </div>
                ) : (
                    files.map(file => (
                        <div key={file._id} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden group hover:shadow-md transition-all flex flex-col">
                            {/* Preview Window */}
                            <div className="h-32 bg-slate-50 overflow-hidden flex items-center justify-center relative">
                                {file.mimetype.startsWith('image/') ? (
                                    <img src={file.url} alt={file.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                ) : (
                                    <div className="text-slate-300">
                                        <FiFileText size={48} />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-colors"></div>
                            </div>
                            
                            {/* Metadata */}
                            <div className="p-4 flex-1 flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start mb-1">
                                        <h4 className="text-sm font-bold text-slate-800 truncate pr-2" title={file.name}>
                                            {file.name}
                                        </h4>
                                        <button 
                                            onClick={() => handleDelete(file._id)} 
                                            className="text-slate-400 hover:text-red-500 p-1"
                                            title="Delete permanently"
                                        >
                                            <FiTrash2 size={14} />
                                        </button>
                                    </div>
                                    <p className="text-xs text-slate-400 uppercase">{file.mimetype.split('/')[1] || 'FILE'}</p>
                                </div>
                                
                                <div className="mt-3 flex justify-between items-center text-xs text-slate-500 font-medium">
                                    <span>{formatBytes(file.size)}</span>
                                    <a href={file.url} target="_blank" rel="noreferrer" className="text-brand-500 hover:underline">View</a>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Storage;
