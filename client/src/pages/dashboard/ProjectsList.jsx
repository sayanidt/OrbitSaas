import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const ProjectsList = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [newProject, setNewProject] = useState({ name: '', description: '', status: 'Active' });
    const { token } = useAuth();

    const fetchProjects = async () => {
        try {
            const res = await axios.get('/api/projects');
            setProjects(res.data);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Error fetching projects');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
        // eslint-disable-next-line
    }, []);

    const handleCreateProject = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('/api/projects', newProject);
            setIsCreateModalOpen(false);
            setNewProject({ name: '', description: '', status: 'Active' });
            fetchProjects();
        } catch (err) {
            setError(err.response?.data?.message || 'Server error creating project.');
        }
    };

    const handleDeleteProject = async (id) => {
        if (!window.confirm('Are you sure you want to delete this project?')) return;
        try {
            await axios.delete(`/api/projects/${id}`);
            fetchProjects();
        } catch (error) {
            console.error(error);
            setError(error.response?.data?.message || 'Failed to delete project');
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading projects...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Projects</h2>
                    <p className="text-sm text-slate-500 mt-1">Manage and track your active workspace projects.</p>
                </div>
                <button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="px-4 py-2 bg-brand-600 text-white font-semibold rounded-lg hover:bg-brand-700 shadow-md transition-colors"
                >
                    + New Project
                </button>
            </div>

            {error && <div className="p-4 bg-red-50 text-red-600 rounded-lg">{error}</div>}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.length === 0 ? (
                    <div className="col-span-full p-8 text-center text-slate-500 bg-white rounded-2xl shadow-sm border border-slate-200">
                        No projects found. Create one to get started!
                    </div>
                ) : (
                    projects.map(project => (
                        <Link to={`/dashboard/projects/${project._id}`} key={project._id} className="block group">
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 group-hover:shadow-md group-hover:border-brand-500 transition-all relative">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-lg font-bold text-slate-800">{project.name}</h3>
                                    <div className={`text-xs font-bold px-2 py-1 rounded-full ${project.status === 'Active' ? 'bg-green-100 text-green-700' : project.status === 'Completed' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                        {project.status}
                                    </div>
                                </div>
                                <p className="text-sm text-slate-600 mb-6">{project.description}</p>
                                <div className="text-xs text-slate-400 border-t border-slate-100 pt-4 flex justify-between items-center">
                                    <span>Created by {project.createdBy?.name || 'System'}</span>
                                    <button onClick={(e) => { e.preventDefault(); handleDeleteProject(project._id); }} className="text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition-opacity p-1">
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </Link>
                    ))
                )}
            </div>

            {/* Create Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
                        <h3 className="text-xl font-bold mb-4">Create New Project</h3>
                        <form onSubmit={handleCreateProject} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Project Name</label>
                                <input required type="text" value={newProject.name} onChange={(e) => setNewProject({...newProject, name: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                                <textarea required value={newProject.description} onChange={(e) => setNewProject({...newProject, description: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg" rows="3"></textarea>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="px-4 py-2 text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200">Cancel</button>
                                <button type="submit" className="px-4 py-2 text-white bg-brand-600 rounded-lg hover:bg-brand-700">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProjectsList;
