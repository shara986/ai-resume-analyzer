import { useState } from 'react';
import {
    Users, BarChart3, Target, PieChart,
    ArrowUpRight, Download, Search, Filter,
    MoreHorizontal, CheckCircle2, XCircle, Clock
} from 'lucide-react';

const AdminDashboard = () => {
    const [searchTerm, setSearchTerm] = useState('');

    const stats = [
        { label: 'Total Analyzed', value: '1,284', icon: Users, delta: '+12%', color: 'text-blue-600' },
        { label: 'Avg. ATS Match', value: '72%', icon: BarChart3, delta: '+2.4%', color: 'text-brand' },
        { label: 'Top Missing Skill', value: 'Golang', icon: Target, delta: 'High Demand', color: 'text-red-500' },
        { label: 'Role Volume', value: 'SDE-III', icon: PieChart, delta: 'Popular', color: 'text-purple-600' }
    ];

    const submissions = [
        { id: 1, name: 'Candidate Alpha', role: 'Full Stack Dev', score: 85, status: 'Highly Eligible', date: '2026-02-18' },
        { id: 2, name: 'Sharayu Patil', role: 'Sr. Software Engineer', score: 74, status: 'Eligible', date: '2026-02-19' },
        { id: 3, name: 'John Doe', role: 'Product Manager', score: 45, status: 'Not Eligible', date: '2026-02-17' },
        { id: 4, name: 'Alice Smith', role: 'UX Designer', score: 62, status: 'Partially Eligible', date: '2026-02-19' },
        { id: 5, name: 'Bob Wilson', role: 'Data Scientist', score: 91, status: 'Highly Eligible', date: '2026-02-18' },
    ];

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Highly Eligible': return 'bg-green-100 text-green-700';
            case 'Eligible': return 'bg-blue-100 text-blue-700';
            case 'Partially Eligible': return 'bg-orange-100 text-orange-700';
            default: return 'bg-red-100 text-red-700';
        }
    };

    return (
        <div className="max-w-7xl mx-auto py-8 space-y-8">
            <div className="flex justify-between items-end">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black font-heading text-slate-900">Platform Analytics</h1>
                    <p className="text-slate-500">Mission control for enterprise talent intelligence and system health.</p>
                </div>
                <button className="btn-primary flex items-center gap-2 text-xs">
                    <Download size={14} /> Export Global Data
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <div key={i} className="saas-card p-6 bg-white border-slate-200">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-2 bg-slate-50 text-slate-400 rounded-lg">
                                <stat.icon size={20} />
                            </div>
                            <span className="text-[10px] font-black font-heading text-green-600 flex items-center gap-0.5">
                                {stat.delta} <ArrowUpRight size={10} />
                            </span>
                        </div>
                        <div className="space-y-1">
                            <p className="text-2xl font-black font-heading text-slate-900">{stat.value}</p>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Submissions Management */}
            <div className="saas-card bg-white border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <h3 className="text-sm font-black font-heading text-slate-900 uppercase tracking-widest">Recent Intelligence Audits</h3>
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                            <input
                                type="text"
                                placeholder="Search candidates..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-xs focus:ring-2 focus:ring-brand/20 transition-all focus:outline-none w-64"
                            />
                        </div>
                        <button className="btn-secondary flex items-center gap-2 text-xs py-2">
                            <Filter size={14} /> Filter
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="saas-table">
                        <thead>
                            <tr>
                                <th>Candidate Name</th>
                                <th>Job Role</th>
                                <th>Match Score</th>
                                <th>Decision State</th>
                                <th>Audit Date</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {submissions.map((sub) => (
                                <tr key={sub.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-black text-xs text-slate-400 uppercase">
                                                {sub.name.charAt(0)}
                                            </div>
                                            <span className="font-bold text-slate-700">{sub.name}</span>
                                        </div>
                                    </td>
                                    <td className="text-slate-500 font-medium">{sub.role}</td>
                                    <td>
                                        <div className="flex items-center gap-2">
                                            <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full ${sub.score > 80 ? 'bg-green-500' : sub.score > 60 ? 'bg-brand' : 'bg-red-500'}`}
                                                    style={{ width: `${sub.score}%` }}
                                                ></div>
                                            </div>
                                            <span className="text-xs font-black text-slate-900">{sub.score}%</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${getStatusStyle(sub.status)}`}>
                                            {sub.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                                            <Clock size={12} /> {sub.date}
                                        </div>
                                    </td>
                                    <td>
                                        <button className="p-1 hover:bg-slate-200 rounded-md text-slate-400 transition-colors">
                                            <MoreHorizontal size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
                    <button className="text-xs font-black font-heading text-brand hover:underline uppercase tracking-widest">View All Submissions</button>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
