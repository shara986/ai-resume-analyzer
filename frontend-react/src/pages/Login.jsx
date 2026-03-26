import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Lock, Mail, ArrowRight } from 'lucide-react';

const Login = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await fetch('http://localhost:8000/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('token', data.access_token);
                localStorage.setItem('role', data.role);
                localStorage.setItem('userName', data.name);
                localStorage.setItem('isAuthenticated', 'true');
                navigate(data.role === 'candidate' ? '/dashboard' : '/admin');
            } else {
                setError(data.detail || 'Login failed');
            }
        } catch (err) {
            setError('Connection to backend failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F9FAFB] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-body">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <Link to="/" className="flex justify-center items-center gap-2 mb-6">
                    <div className="text-brand p-1.5 bg-blue-50 rounded-lg">
                        <Shield size={28} fill="currentColor" fillOpacity={0.2} />
                    </div>
                    <span className="text-2xl font-black font-heading text-slate-900 tracking-tight">
                        Resume<span className="text-brand">Intel</span>
                    </span>
                </Link>
                <h2 className="text-center text-3xl font-black font-heading text-slate-900">Sign in to your account</h2>
                <p className="mt-2 text-center text-sm text-slate-500">
                    Or{' '}
                    <Link to="/signup" className="font-bold text-brand hover:text-brand-hover transition-colors">
                        create a new professional account
                    </Link>
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow-sm sm:rounded-lg sm:px-10 border border-slate-200">
                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-md">
                            {error}
                        </div>
                    )}
                    <form className="space-y-6" onSubmit={handleLogin}>
                        <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-1">
                                Professional Email
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                                <input
                                    type="email"
                                    required
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="name@company.com"
                                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-md shadow-sm placeholder-slate-300 focus:outline-none focus:ring-brand focus:border-brand sm:text-sm text-slate-700"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-1">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                                <input
                                    type="password"
                                    required
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    placeholder="••••••••••••"
                                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-md shadow-sm placeholder-slate-300 focus:outline-none focus:ring-brand focus:border-brand sm:text-sm text-slate-700"
                                />
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-black font-heading uppercase tracking-widest text-white bg-brand hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand transition-all disabled:opacity-50"
                            >
                                {loading ? 'Signing in...' : 'Sign in'} <ArrowRight className="ml-2" size={16} />
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;
