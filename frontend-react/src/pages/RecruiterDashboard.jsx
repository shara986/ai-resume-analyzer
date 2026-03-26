import { useState, useEffect } from 'react';
import {
    Users,
    PieChart,
    BarChart,
    Filter,
    Download,
    ArrowUpRight,
    Eye,
    Copy,
    TrendingUp
} from 'lucide-react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

const RecruiterDashboard = () => {
    const [candidates, setCandidates] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        const token = localStorage.getItem('token');
        try {
            const [canRes, anaRes] = await Promise.all([
                fetch('http://localhost:8000/recruiter/candidates', {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch('http://localhost:8000/recruiter/analytics', {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            if (canRes.ok) setCandidates(await canRes.json());
            if (anaRes.ok) setAnalytics(await anaRes.json());
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filteredCandidates = candidates.filter(c =>
        c.name.toLowerCase().includes(filter.toLowerCase()) ||
        c.skills.toLowerCase().includes(filter.toLowerCase())
    );

    const scoreDistData = {
        labels: ['0-10', '10-20', '20-30', '30-40', '40-50', '50-60', '60-70', '70-80', '80-90', '90-100'],
        datasets: [{
            label: 'Candidate Count',
            data: analytics?.score_distribution || [],
            backgroundColor: '#3B82F6',
            borderRadius: 4
        }]
    };

    if (loading) return <div className="p-8 text-center text-slate-500 font-bold uppercase tracking-widest">Loading Recruitment Intelligence...</div>;

    return (
        <div className="max-w-7xl mx-auto p-6 font-body bg-[#F9FAFB] min-h-screen">
            <header className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black font-heading text-slate-900 tracking-tight">
                        Recruiter <span className="text-brand">Admin</span> Console
                    </h1>
                    <p className="text-slate-500 font-medium">Global talent pool analytics and precision ranking.</p>
                </div>
                <div className="flex gap-3">
                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Filter candidates..."
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-brand focus:border-brand w-64 shadow-sm"
                        />
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-8">
                <StatCard title="Total Analyzed" value={analytics?.total_analyzed || 0} icon={<Users className="text-blue-500" />} />
                <StatCard title="Top Eligibility" value="24%" icon={<ArrowUpRight className="text-emerald-500" />} />
                <StatCard title="Active Jobs" value="12" icon={<BarChart className="text-purple-500" />} />
                <StatCard title="Monthly Growth" value="+18%" icon={<TrendingUp className="text-orange-500" />} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Analytics Panel */}
                <div className="lg:col-span-1 space-y-8">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                        <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Score Distribution</h2>
                        <div className="h-64">
                            <Bar
                                data={scoreDistData}
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    plugins: { legend: { display: false } },
                                    scales: { y: { beginAtZero: true, grid: { display: false } }, x: { grid: { display: false } } }
                                }}
                            />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                        <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Top Missing Skills</h2>
                        <div className="space-y-4">
                            {analytics?.common_missing_skills?.map((s, i) => (
                                <div key={i}>
                                    <div className="flex justify-between text-xs font-bold mb-1 uppercase">
                                        <span className="text-slate-600">{s.skill}</span>
                                        <span className="text-brand">{s.count} Candidates</span>
                                    </div>
                                    <div className="h-1.5 bg-slate-100 rounded-full">
                                        <div className="h-full bg-brand" style={{ width: `${(s.count / (analytics.total_analyzed || 1)) * 100}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Candidate Ranking Table */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                        <h2 className="text-lg font-black font-heading text-slate-900">Ranked Talent Pool</h2>
                        <button className="text-xs font-black text-brand uppercase tracking-widest hover:underline">Download CSV</button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Candidate</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">ATS Score</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Eligibility</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredCandidates.map((c) => (
                                    <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-slate-800 text-sm">{c.name}</div>
                                            <div className="text-[10px] text-slate-400 font-medium">{c.email}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="inline-flex items-center px-2.5 py-1 rounded-md bg-blue-50 text-brand text-xs font-black">
                                                {c.score}%
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-xs font-bold">
                                            <span className={
                                                c.eligibility === 'Eligible' ? 'text-emerald-600' :
                                                    c.eligibility.includes('Partially') ? 'text-amber-600' : 'text-red-600'
                                            }>
                                                {c.eligibility}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button className="p-1.5 text-slate-400 hover:text-brand transition-colors" title="View Details">
                                                    <Eye size={18} />
                                                </button>
                                                <button className="p-1.5 text-slate-400 hover:text-brand transition-colors" title="Compare">
                                                    <Copy size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
        <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
            <p className="text-2xl font-black text-slate-900">{value}</p>
        </div>
        <div className="p-3 bg-slate-50 rounded-xl">
            {icon}
        </div>
    </div>
);

export default RecruiterDashboard;
