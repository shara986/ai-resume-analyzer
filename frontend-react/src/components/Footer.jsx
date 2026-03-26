import { Link } from 'react-router-dom';
import { Terminal, Shield, Lock, Globe, Database } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-slate-900 text-white border-t border-slate-700 py-3 mt-auto">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    {/* Operational Node Info */}
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <Terminal size={12} className="text-slate-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Node: HQ-ALPHA-01</span>
                        </div>
                        <span className="h-3 w-[1px] bg-slate-700"></span>
                        <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-tighter">
                            <Database size={12} /> Sync Status: Nominal
                        </div>
                    </div>

                    {/* Quick Registry */}
                    <div className="flex items-center gap-4 text-[9px] font-black uppercase text-slate-400 tracking-widest">
                        <Link to="/about" className="hover:text-white transition-colors">Architecture</Link>
                        <Link to="/contact" className="hover:text-white transition-colors">Support</Link>
                        <Link to="/" className="hover:text-white transition-colors">Privacy_Protocol</Link>
                        <Link to="/admin" className="hover:text-white transition-colors">Global_Audit</Link>
                    </div>

                    {/* Security Certs */}
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 px-2 py-0.5 border border-slate-700 rounded-sm">
                            <Shield size={10} className="text-blue-500" />
                            <span className="text-[8px] font-mono text-slate-500 uppercase">SOC2_v3</span>
                        </div>
                        <div className="flex items-center gap-1 px-2 py-0.5 border border-slate-700 rounded-sm">
                            <Lock size={10} className="text-blue-500" />
                            <span className="text-[8px] font-mono text-slate-500 uppercase">AES_256</span>
                        </div>
                        <span className="text-[9px] font-black text-slate-600 uppercase tracking-tighter ml-2">© 2026 ResumeIntel Ultimate</span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
