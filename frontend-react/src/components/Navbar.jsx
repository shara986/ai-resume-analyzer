import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, LayoutDashboard, FileSearch, UserCircle, Menu, X, ArrowRightLeft, LogIn } from 'lucide-react';

const Navbar = () => {
    const location = useLocation();
    const [scrolled, setScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [userRole, setUserRole] = useState(null);
    const [userName, setUserName] = useState('');

    useEffect(() => {
        const auth = localStorage.getItem('isAuthenticated') === 'true';
        setIsAuthenticated(auth);
        setUserRole(localStorage.getItem('role'));
        setUserName(localStorage.getItem('userName'));
    }, [location]);

    const handleLogout = () => {
        localStorage.clear();
        setIsAuthenticated(false);
        setUserRole(null);
        window.location.href = '/';
    };

    const navLinks = [
        { name: 'Home', path: '/', icon: null },
    ];

    if (isAuthenticated) {
        if (userRole === 'candidate') {
            navLinks.push({ name: 'My Dashboard', path: '/dashboard', icon: <LayoutDashboard size={14} /> });
            navLinks.push({ name: 'Analyze', path: '/analyze', icon: <FileSearch size={14} /> });
            navLinks.push({ name: 'Interview Prep', path: '/interview-prep', icon: <FileSearch size={14} /> });
        } else if (userRole === 'recruiter') {
            navLinks.push({ name: 'Admin Console', path: '/admin', icon: <LayoutDashboard size={14} /> });
            navLinks.push({ name: 'Comparison', path: '/comparison', icon: <ArrowRightLeft size={14} /> });
        }
    }

    return (
        <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-5'}`}>
            <div className="container-tight flex items-center justify-between">
                {/* Logo Section */}
                <Link to="/" className="flex items-center gap-2 group">
                    <div className="text-brand p-1.5 bg-blue-50 rounded-lg group-hover:scale-110 transition-transform">
                        <Shield size={22} fill="currentColor" fillOpacity={0.2} />
                    </div>
                    <span className="text-lg font-black font-heading text-slate-900 tracking-tight">
                        Resume<span className="text-brand">Intel</span>
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center gap-8">
                    <div className="flex items-center gap-6">
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`text-[10px] font-black uppercase tracking-[0.2em] transition-all ${location.pathname === link.path
                                    ? 'text-brand border-b-2 border-brand pb-1'
                                    : 'text-slate-500 hover:text-slate-900'
                                    }`}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    <div className="h-6 w-[1px] bg-slate-200 mx-2"></div>

                    <div className="flex items-center gap-3">
                        {!isAuthenticated ? (
                            <>
                                <Link to="/login" className="text-slate-500 hover:text-slate-900 text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 px-3">
                                    <LogIn size={14} /> Sign In
                                </Link>
                                <Link to="/signup" className="btn-primary text-[10px] font-black uppercase tracking-[0.2em] px-6 py-2.5">
                                    Join Platform
                                </Link>
                            </>
                        ) : (
                            <div className="flex items-center gap-4">
                                <div className="flex flex-col items-end">
                                    <span className="text-[10px] font-black text-slate-900 uppercase tracking-tighter">{userName}</span>
                                    <span className="text-[8px] font-bold text-brand uppercase tracking-widest">{userRole}</span>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                                    title="Logout"
                                >
                                    <LogIn size={18} className="rotate-180" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Mobile Menu Icon */}
                <div className="md:hidden">
                    <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-slate-600">
                        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Sidebar */}
            {isMenuOpen && (
                <div className="absolute top-full left-0 w-full bg-white border-b border-slate-100 p-6 flex flex-col gap-4 md:hidden shadow-xl animate-in slide-in-from-top duration-300">
                    {navLinks.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            onClick={() => setIsMenuOpen(false)}
                            className="text-xs font-black text-slate-700 uppercase tracking-widest p-2 hover:bg-slate-50 rounded"
                        >
                            {link.name}
                        </Link>
                    ))}
                    {!isAuthenticated ? (
                        <Link to="/login" onClick={() => setIsMenuOpen(false)} className="btn-primary text-center">
                            Sign In
                        </Link>
                    ) : (
                        <button onClick={handleLogout} className="btn-secondary text-red-500 border-red-100 hover:bg-red-50">
                            Logout
                        </button>
                    )}
                </div>
            )}
        </nav>
    );
};

export default Navbar;
