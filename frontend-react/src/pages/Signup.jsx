import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Mail, Lock, User, Briefcase, ChevronRight } from 'lucide-react';

const Signup = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'candidate' // Default role
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSignup = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await fetch('http://localhost:8000/auth/signup', {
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
                setError(data.detail || 'Signup failed');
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
                <h2 className="text-center text-3xl font-black font-heading text-slate-900">Create your account</h2>
                <p className="mt-2 text-center text-sm text-slate-500">
                    Already have an account?{' '}
                    <Link to="/login" className="font-bold text-brand hover:text-brand-hover transition-colors">
                        Sign in to your dashboard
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
                    <form className="space-y-6" onSubmit={handleSignup}>
                        <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-1">
                                Full Name
                            </label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="Jane Doe"
                                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-md shadow-sm focus:ring-brand focus:border-brand sm:text-sm text-slate-700"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-1">
                                Work Email
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                                <input
                                    type="email"
                                    required
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="jane@example.com"
                                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-md shadow-sm focus:ring-brand focus:border-brand sm:text-sm text-slate-700"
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
                                    placeholder="Minimum 8 characters"
                                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-md shadow-sm focus:ring-brand focus:border-brand sm:text-sm text-slate-700"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">
                                Select Your Role
                            </label>
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, role: 'candidate' })}
                                    className={`flex flex-col items-center justify-center p-4 border rounded-lg transition-all ${formData.role === 'candidate' ? 'border-brand bg-blue-50 ring-1 ring-brand' : 'border-slate-200 hover:border-slate-300'}`}
                                >
                                    <User size={20} className={formData.role === 'candidate' ? 'text-brand' : 'text-slate-400'} />
                                    <span className={`text-[10px] font-black uppercase mt-2 ${formData.role === 'candidate' ? 'text-brand' : 'text-slate-500'}`}>Candidate</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, role: 'recruiter' })}
                                    className={`flex flex-col items-center justify-center p-4 border rounded-lg transition-all ${formData.role === 'recruiter' ? 'border-brand bg-blue-50 ring-1 ring-brand' : 'border-slate-200 hover:border-slate-300'}`}
                                >
                                    <Briefcase size={20} className={formData.role === 'recruiter' ? 'text-brand' : 'text-slate-400'} />
                                    <span className={`text-[10px] font-black uppercase mt-2 ${formData.role === 'recruiter' ? 'text-brand' : 'text-slate-500'}`}>Recruiter</span>
                                </button>
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-black font-heading uppercase tracking-widest text-white bg-brand hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand transition-all disabled:opacity-50"
                            >
                                {loading ? 'Creating Account...' : 'Create My Account'} <ChevronRight className="ml-1" size={16} />
                            </button>
                        </div>
                    </form>

                    <div className="mt-6 pt-6 border-t border-slate-100">
                        <div className="grid grid-cols-3 gap-3">
                            <SignupTrustItem title="ISO 27001" />
                            <SignupTrustItem title="GDPR Compliant" />
                            <SignupTrustItem title="99.9% Uptime" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SignupTrustItem = ({ title }) => (
    <div className="text-center p-2 bg-slate-50 rounded border border-slate-100">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{title}</span>
    </div>
);

export default Signup;
