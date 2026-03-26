import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    FileText, Award, Clock, ArrowRight,
    PieChart, Briefcase, ChevronRight,
    Search, Calendar, Terminal, Database, ShieldCheck
} from 'lucide-react';

const Dashboard = () => {
    const [history, setHistory] = useState([]);

    useEffect(() => {
        const savedHistory = JSON.parse(localStorage.getItem('resumeHistory')) || [];
        setHistory(savedHistory);
    }, []);

    const recentEvaluations = history.slice(0, 4);

    return (
        <div className="space-y-1 -mt-2">
            {/* Command Bar */}
            <div className="bg-slate-900 text-white px-4 py-2 flex items-center justify-between border-b border-slate-700">
                <div className="flex items-center gap-3">
                    <Terminal size={14} className="text-slate-400" />
                    <h1 className="text-[11px] font-black uppercase tracking-widest leading-none">Intelligence Hub / Personal Access</h1>
                </div>
                <div className="flex gap-2">
                    <button className="btn-primary py-1 px-3 text-[9px]">Export Audit Package</button>
                    <Link to="/analyze" className="bg-blue-600 text-white px-3 py-1 rounded-sm text-[9px] font-black uppercase hover:bg-blue-500 transition-colors">New Evaluation</Link>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-1">
                {/* Stats Sidebar */}
                <div className="lg:col-span-3 space-y-1">
                    <div className="enterprise-card p-4 bg-white">
                        <h3 className="text-[10px] font-black uppercase text-slate-500 mb-3 border-b border-slate-100 pb-2">Profile Overview</h3>
                        <div className="flex flex-col items-center py-4">
                            <div className="w-16 h-16 bg-slate-100 rounded-sm mb-3 flex items-center justify-center border border-slate-200">
                                <Award size={32} className="text-slate-300" />
                            </div>
                            <h2 className="text-sm font-black text-slate-900 uppercase">Sharayu Patil</h2>
                            <p className="text-[9px] text-slate-400 font-mono">ID: USER_986234</p>
                        </div>
                    </div>

                    <div className="enterprise-card p-4 bg-slate-50 flex-grow">
                        <h3 className="text-[10px] font-black uppercase text-slate-500 mb-3 tracking-widest">Aggregate Metrics</h3>
                        <div className="space-y-3">
                            <StatBox label="Total Screens" value={history.length} />
                            <StatBox label="Mean Score" value={`${history.length ? Math.round(history.reduce((a, b) => a + b.atsScore, 0) / history.length) : 0}%`} />
                            <StatBox label="Elite Ratio" value="1:4" />
                        </div>
                    </div>
                </div>

                {/* Main Activity Pane */}
                <div className="lg:col-span-9 space-y-1">
                    <div className="enterprise-card bg-white overflow-hidden">
                        <div className="px-4 py-2 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="text-[10px] font-black uppercase text-slate-900 tracking-wider flex items-center gap-2">
                                <Clock size={12} /> Recent Extractions
                            </h3>
                            <Link to="/history" className="text-[9px] font-black text-blue-600 uppercase hover:underline">View Full Archive</Link>
                        </div>
                        <div className="grid grid-cols-1 divide-y divide-slate-100">
                            {recentEvaluations.map((h, i) => (
                                <div key={i} className="p-3 hover:bg-slate-50 transition-colors flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-slate-100 text-slate-600 rounded-sm">
                                            <FileText size={16} />
                                        </div>
                                        <div>
                                            <h4 className="text-[11px] font-black text-slate-900 uppercase leading-none mb-1">{h.fileName}</h4>
                                            <div className="flex items-center gap-2 text-[9px] text-slate-400 font-bold uppercase">
                                                <span>{h.role || 'No Role Assigned'}</span>
                                                <span>•</span>
                                                <span className="font-mono tracking-tighter">REF_{h.id.toString().slice(-6)}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <p className="text-[10px] font-black text-slate-900">{h.atsScore}%</p>
                                            <p className="text-[8px] uppercase font-bold text-slate-400">Match score</p>
                                        </div>
                                        <button className="p-1 text-slate-300 hover:text-slate-900 transition-colors">
                                            <ChevronRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {history.length === 0 && (
                                <div className="p-10 text-center text-[10px] text-slate-400 uppercase font-black tracking-widest italic">
                                    Archive Empty. No Evaluation Data Detected.
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
                        <div className="enterprise-card p-4 bg-white">
                            <div className="flex items-center gap-2 mb-4">
                                <Database size={14} className="text-slate-500" />
                                <h3 className="text-[10px] font-black uppercase text-slate-600 tracking-widest">Resource Allocation</h3>
                            </div>
                            <div className="space-y-2">
                                <ResourceUsage label="Neural Memory" used={42} />
                                <ResourceUsage label="Queue Priority" used={88} />
                                <ResourceUsage label="API Quota" used={15} />
                            </div>
                        </div>
                        <div className="enterprise-card p-4 bg-slate-900 text-white">
                            <div className="flex items-center gap-2 mb-3">
                                <ShieldCheck size={14} className="text-blue-500" />
                                <h3 className="text-[10px] font-black uppercase text-slate-300 tracking-widest">Security Audit</h3>
                            </div>
                            <p className="text-[10px] text-slate-400 leading-tight mb-4">
                                System integrity is nominal. Last identity verification passed. All data encrypted.
                            </p>
                            <button className="w-full py-1 border border-slate-700 text-[9px] font-black uppercase text-slate-400 hover:bg-slate-800 hover:text-white transition-all">Re-Verify Node Access</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatBox = ({ label, value }) => (
    <div className="flex justify-between items-end border-b border-slate-200 pb-2">
        <span className="text-[9px] font-black text-slate-500 uppercase">{label}</span>
        <span className="text-lg font-black text-slate-900 leading-none">{value}</span>
    </div>
);

const ResourceUsage = ({ label, used }) => (
    <div className="space-y-1">
        <div className="flex justify-between text-[8px] font-black text-slate-500 uppercase">
            <span>{label}</span>
            <span>{used}%</span>
        </div>
        <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-slate-900" style={{ width: `${used}%` }}></div>
        </div>
    </div>
);

export default Dashboard;
