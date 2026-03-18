import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiMail, FiLock, FiArrowRight } from 'react-icons/fi';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        const result = await login(email, password);
        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.message);
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-accent-darker flex items-center justify-center p-4 relative overflow-hidden">

            {/* Background elements */}
            <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: "radial-gradient(rgba(255, 255, 255, 1) 2px, transparent 2px)", backgroundSize: "32px 32px" }}></div>

            <div className="industrial-card bg-accent-dark p-8 md:p-10 w-full max-w-md relative z-10 border-2 border-slate-800 shadow-2xl">
                
                {/* Hazard Tape top accent */}
                <div className="absolute top-0 left-0 w-full h-2 hazard-tape rounded-t-xl opacity-80"></div>

                <div className="text-center mb-10 mt-2">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-lg bg-transparent border-2 border-accent-mint text-accent-mint mb-6 transform -rotate-3 transition-transform shadow-[inset_0_4px_8px_rgba(74,222,128,0.2)]">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </div>
                    <h2 className="text-3xl font-black text-white tracking-widest uppercase">OrbitSaaS</h2>
                    <p className="text-slate-500 font-bold uppercase tracking-wider mt-3 text-xs">System Authorization Gateway</p>
                </div>

                {error && (
                    <div className="mb-6 p-4 rounded-lg bg-red-900/30 border-2 border-red-500/50 text-red-400 font-bold text-xs uppercase flex items-center gap-3">
                        <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Terminal ID (Email)</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-accent-mint transition-colors">
                                <FiMail size={18} />
                            </div>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="block w-full pl-12 pr-4 py-3.5 border-2 border-slate-700 rounded-xl bg-accent-darker text-white placeholder-slate-600 focus:outline-none focus:ring-0 focus:border-accent-mint transition-all shadow-inner font-bold"
                                placeholder="OPERATIVE@NETWORK.COM"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center ml-1">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Access Code</label>
                            <a href="#" className="text-[10px] font-bold text-brand-500 hover:text-white uppercase tracking-wider transition-colors">Reset Sync?</a>
                        </div>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-accent-mint transition-colors">
                                <FiLock size={18} />
                            </div>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="block w-full pl-12 pr-4 py-3.5 border-2 border-slate-700 rounded-xl bg-accent-darker text-white placeholder-slate-600 focus:outline-none focus:ring-0 focus:border-accent-mint transition-all shadow-inner font-bold tracking-widest"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full flex justify-center items-center gap-3 py-4 border-2 border-accent-mint rounded-xl shadow-lg shadow-accent-mint/20 text-sm font-black text-slate-900 uppercase tracking-widest bg-accent-mint hover:bg-accent-mintHover focus:outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
                    >
                        {isSubmitting ? 'Authenticating...' : 'Engage Link'}
                        {!isSubmitting && <FiArrowRight className="transform group-hover:translate-x-1 transition-transform" size={18} />}
                    </button>
                    
                    <div className="relative mt-8 flex items-center justify-center">
                        <span className="absolute bg-accent-dark px-4 text-[10px] font-bold uppercase tracking-widest text-slate-500">External Auth</span>
                        <div className="w-full border-t border-slate-800 border-dashed"></div>
                    </div>

                    <div className="mt-8 grid grid-cols-2 gap-4">
                        <button type="button" className="flex items-center justify-center gap-2 w-full py-3.5 px-4 border-2 border-slate-700 rounded-xl bg-accent-darker hover:border-brand-500 hover:bg-brand-500/10 text-xs font-bold uppercase tracking-wider text-slate-300 transition-colors group">
                            <svg className="w-4 h-4 text-slate-400 group-hover:text-brand-500 transition-colors" fill="currentColor" viewBox="0 0 24 24"><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"/></svg>
                            Google
                        </button>
                        <button type="button" className="flex items-center justify-center gap-2 w-full py-3.5 px-4 border-2 border-slate-700 rounded-xl bg-accent-darker hover:border-brand-500 hover:bg-brand-500/10 text-xs font-bold uppercase tracking-wider text-slate-300 transition-colors group">
                            <svg className="w-4 h-4 text-slate-400 group-hover:text-brand-500 transition-colors" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
                            GitHub
                        </button>
                    </div>
                </form>

                <div className="mt-10 pt-6 border-t border-slate-800 text-center">
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                        No Registered Clearance?{' '}
                        <Link to="/register" className="font-black text-brand-500 hover:text-white transition-colors ml-2 underline decoration-brand-500/30 underline-offset-4">Initialize Workspace</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
