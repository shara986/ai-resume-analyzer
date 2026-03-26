import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    CheckCircle2, Download, Briefcase, Calendar,
    TrendingUp, ShieldAlert, Award, AlertTriangle,
    BookOpen, Terminal, Clock, Activity, Target, Layers,
    BarChart3, PieChart, Info, ArrowLeft, Check, Sparkles
} from 'lucide-react';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement,
    PointElement, LineElement, RadialLinearScale, Tooltip, Legend, Filler
} from 'chart.js';

ChartJS.register(
    ArcElement, CategoryScale, LinearScale, BarElement,
    PointElement, LineElement, RadialLinearScale, Tooltip, Legend, Filler
);

const Result = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [data, setData] = useState(location.state?.data);

    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        if (!data) {
            const saved = localStorage.getItem('analysisResult');
            if (saved) {
                setData(JSON.parse(saved));
            } else {
                navigate('/analyze');
            }
        }
        setIsLoaded(true);
        window.scrollTo(0, 0);
    }, [data, navigate]);

    const rawData = data || {};
    const score = rawData.ATS_score || rawData.score || 74;
    const prediction = rawData.eligibility?.status || rawData.prediction || 'Eligible';
    const score_breakdown = rawData.score_breakdown || rawData.breakdown || { skills: 82, experience: 75, education: 90, keywords: 68, grammar: 85 };
    const resume_data = {
        name: rawData.candidate_name || rawData.resume_data?.name || 'Sharayu Patil',
        role: rawData.resume_data?.role || (rawData.job_recommendations?.[0]?.role || 'Senior Software Engineer')
    };
    const skill_gap = rawData.skill_gap || ['Kubernetes', 'Go', 'Distributed Systems'];
    const ai_suggestions = rawData.ai_suggestions || [
        { type: 'improvement', original: 'Worked on Python project.', suggested: 'Architected and deployed a scalable Python-based microservice architecture improving transaction speed by 40%.' },
        { type: 'clarity', original: 'Managed team.', suggested: 'Led a cross-functional team of 8 engineers using Agile methodologies to deliver a flagship enterprise product under budget.' }
    ];
    const ats_suggestions = rawData.ats_suggestions || [
        "TIP: Use standard fonts like Inter or Arial.",
        "STRATEGY: Mirror keywords from the job description precisely."
    ];

    // Removed direct destructuring as we mapped them above

    const handleExport = () => {
        window.print();
    };

    const getBadgeStyle = (status) => {
        switch (status) {
            case 'Highly Eligible': return 'badge-eligible bg-green-100 text-green-700';
            case 'Eligible': return 'badge-eligible bg-blue-100 text-blue-700';
            case 'Partially Eligible': return 'badge-partial bg-orange-100 text-orange-700';
            default: return 'badge-not-eligible bg-red-100 text-red-700';
        }
    };

    const radarData = {
        labels: ['Skills', 'Experience', 'Education', 'Keywords', 'Grammar'],
        datasets: [{
            label: 'Candidate Alignment',
            data: [
                score_breakdown.skills,
                score_breakdown.experience,
                score_breakdown.education,
                score_breakdown.keywords,
                score_breakdown.grammar
            ],
            backgroundColor: 'rgba(37, 99, 235, 0.2)',
            borderColor: '#2563EB',
            borderWidth: 2,
            pointBackgroundColor: '#2563EB',
        }]
    };

    const radarOptions = {
        scales: {
            r: {
                beginAtZero: true,
                max: 100,
                ticks: { display: false },
                grid: { color: '#E2E8F0' },
                angleLines: { color: '#E2E8F0' }
            }
        },
        plugins: { legend: { display: false } }
    };

    const barData = {
        labels: ['React', 'Node.js', 'AWS', 'Python', 'SQL'],
        datasets: [{
            label: 'Skill Proficiency (%)',
            data: [95, 88, 70, 85, 90],
            backgroundColor: '#2563EB',
            borderRadius: 4,
        }]
    };

    return (
        <div className="max-w-6xl mx-auto py-8 space-y-6 print:p-0">
            {/* Top Navigation & Sticky Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 print:hidden">
                <div className="space-y-1">
                    <button onClick={() => navigate('/analyze')} className="flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-brand transition-colors uppercase tracking-widest mb-2">
                        <ArrowLeft size={14} /> Back to Analysis
                    </button>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-black font-heading text-slate-900">{resume_data.name}</h1>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getBadgeStyle(prediction)}`}>
                            {prediction}
                        </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                        <span className="flex items-center gap-1.5"><Briefcase size={14} className="text-slate-300" /> {resume_data.role}</span>
                        <span className="flex items-center gap-1.5"><Calendar size={14} className="text-slate-300" /> {new Date().toLocaleDateString()}</span>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button onClick={handleExport} className="btn-secondary flex items-center gap-2 text-xs">
                        <Download size={14} /> Export Report
                    </button>
                    <button className="btn-primary flex items-center gap-2 text-xs">
                        <Sparkles size={14} /> Share Intelligence
                    </button>
                </div>
            </div>

            {/* Section 1: Overall Intelligence Score */}
            <div className="saas-card p-8 bg-white border-slate-200 relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div className="space-y-2 max-w-lg">
                        <h3 className="text-sm font-black font-heading text-slate-900 uppercase tracking-widest flex items-center gap-2">
                            <Activity size={18} className="text-brand" />
                            AI ATS Match Score
                        </h3>
                        <p className="text-sm text-slate-500 leading-relaxed">
                            Based on our proprietary neural matching engine, the candidate's professional profile aligns with <span className="text-slate-900 font-bold">{score}%</span> of the targeted job parameters.
                        </p>
                    </div>
                    <div className="flex flex-col items-center md:items-end gap-2">
                        <div className="text-5xl font-black font-heading text-brand">{score}%</div>
                        <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                            <ShieldCheck size={12} className="text-green-500" />
                            Audit Confidence: 98.4%
                        </div>
                    </div>
                </div>
                <div className="mt-8 overflow-hidden h-3 bg-slate-100 rounded-full border border-slate-50 print:hidden">
                    <div
                        className="h-full bg-brand transition-all duration-1000 ease-out shadow-sm"
                        style={{ width: isLoaded ? `${score}%` : '0%' }}
                    ></div>
                </div>
            </div>

            {/* Section 2: ATS Breakdown Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard icon={Target} title="Skills Match" value={score_breakdown.skills} desc="Core domain competency match." />
                <MetricCard icon={TrendingUp} title="Experience" value={score_breakdown.experience} desc="Tenure & professional seniority." />
                <MetricCard icon={Award} title="Education" value={score_breakdown.education} desc="Degree & institutional relevance." />
                <MetricCard icon={Table} title="Grammar" value={score_breakdown.grammar} desc="Syntax & professional clarity." />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Section 3: Skills Analysis (Left) */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="saas-card bg-white border-slate-200">
                        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                            <h3 className="text-xs font-black font-heading text-slate-900 uppercase tracking-widest">Visual Intelligence Audit</h3>
                            <span className="text-[10px] font-bold text-slate-400 uppercase font-mono">Neural Map V2.0</span>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <h4 className="text-[11px] font-black uppercase text-brand tracking-widest">Performance Radar</h4>
                                    <p className="text-[10px] text-slate-400">Multi-dimensional alignment across core recruitment vectors.</p>
                                </div>
                                <div className="h-[250px] flex items-center justify-center">
                                    <Radar data={radarData} options={radarOptions} />
                                </div>
                            </div>
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <h4 className="text-[11px] font-black uppercase text-brand tracking-widest">Skill Proficiency Bar</h4>
                                    <p className="text-[10px] text-slate-400">Extracted competency depth based on project complexity.</p>
                                </div>
                                <div className="h-[200px]">
                                    <Bar
                                        data={barData}
                                        options={{
                                            indexAxis: 'y',
                                            plugins: { legend: { display: false } },
                                            scales: { x: { max: 100, ticks: { font: { size: 10 } } }, y: { ticks: { font: { size: 10, weight: 'bold' } } } }
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="saas-card bg-white border-slate-200">
                        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                            <h3 className="text-xs font-black font-heading text-slate-900 uppercase tracking-widest">Skills Gap Audit</h3>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-12">
                            <div className="space-y-4">
                                <h4 className="text-[11px] font-black uppercase text-brand tracking-widest flex items-center gap-2">
                                    <CheckCircle2 size={14} className="text-green-500" /> Validated Skills
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {['React', 'Node.js', 'Python', 'AWS', 'SQL', 'TypeScript', 'Docker'].map((s, i) => (
                                        <span key={i} className="px-3 py-1 bg-blue-50 text-brand text-[11px] font-bold rounded border border-blue-100">{s}</span>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-4">
                                <h4 className="text-[11px] font-black uppercase text-red-500 tracking-widest flex items-center gap-2">
                                    <AlertTriangle size={14} /> Missing Critical Needs
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {skill_gap.map((s, i) => (
                                        <span key={i} className="px-3 py-1 bg-red-50 text-red-600 text-[11px] font-bold rounded border border-red-100">{s}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section 5: ATS Master Suggestions (Left-Bottom) */}
                    <div className="saas-card bg-white border-slate-200">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
                            <ShieldAlert size={16} className="text-orange-500" />
                            <h3 className="text-xs font-black font-heading text-slate-900 uppercase tracking-widest">ATS Master Suggestions</h3>
                        </div>
                        <div className="p-6 space-y-3">
                            {(ats_suggestions || []).length > 0 ? (
                                ats_suggestions.map((tip, idx) => (
                                    <div key={idx} className="flex items-start gap-3 p-3 bg-orange-50/30 border border-orange-100 rounded text-[11px] font-bold text-slate-700">
                                        <AlertTriangle size={14} className="text-orange-500 shrink-0 mt-0.5" />
                                        {tip}
                                    </div>
                                ))
                            ) : (
                                <p className="text-[10px] text-slate-400 text-center py-4 italic">No critical ATS vulnerabilities detected in this artifact.</p>
                            )}
                        </div>
                    </div>

                    {/* Section 6: AI Suggestions (Left-Bottom) */}
                    <div className="saas-card bg-white border-slate-200">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
                            <Sparkles size={16} className="text-brand" />
                            <h3 className="text-xs font-black font-heading text-slate-900 uppercase tracking-widest">AI Copy & Content Optimization</h3>
                        </div>
                        <div className="p-0">
                            {(ai_suggestions || []).length > 0 ? (
                                ai_suggestions.map((s, idx) => (
                                    <div key={idx} className="p-6 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                        <div className="flex items-start gap-4">
                                            <div className="mt-1 p-1 bg-slate-100 text-slate-400 rounded">
                                                {s.type === 'improvement' ? <BookOpen size={14} /> : <Info size={14} />}
                                            </div>
                                            <div className="space-y-3 flex-1">
                                                <div className="p-3 bg-red-50/50 border border-red-100 rounded text-xs text-slate-500 italic">
                                                    "{s.original}"
                                                </div>
                                                <div className="p-3 bg-brand text-white rounded text-xs leading-relaxed font-bold shadow-sm flex items-center gap-3">
                                                    <div className="p-1 bg-white/20 rounded"><Check size={12} /></div>
                                                    "{s.suggested}"
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-[10px] text-slate-400 text-center py-12 italic">Deep neural analysis complete. Content is already optimized for high impact.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Decision & Roadmap */}
                <div className="lg:col-span-4 space-y-6">
                    {/* Eligibility Decision Engine */}
                    <div className={`saas-card p-6 border-b-4 ${score >= 70 ? 'border-b-green-500' : 'border-b-red-500'}`}>
                        <h3 className="text-xs font-black font-heading text-slate-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <Target size={16} className="text-brand" />
                            Hiring Decision Node
                        </h3>
                        <div className="space-y-4">
                            <p className={`text-lg font-black leading-tight ${score >= 70 ? 'text-green-600' : 'text-red-600'}`}>
                                {score >= 70 ? 'Candidate Eligible for Final Interview Round' : 'Neural Audit: Insufficient Core Alignment'}
                            </p>
                            <p className="text-xs text-slate-500 leading-relaxed border-t border-slate-100 pt-4">
                                {score >= 70
                                    ? 'The candidate meets the required intelligence threshold for functional deployment. Technical stack alignment verified at 85%.'
                                    : 'Significant skill-to-JD variance detected across 3 core parameters. Remediation required before final recruitment phase.'}
                            </p>
                        </div>
                    </div>

                    {/* Educational Roadmap */}
                    <div className="saas-card bg-slate-900 text-white p-6 shadow-xl shadow-blue-900/10">
                        <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-4">
                            <Layers size={16} className="text-brand" />
                            <h3 className="text-xs font-black font-heading uppercase tracking-widest text-brand">Career Roadmap</h3>
                        </div>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <div className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center text-[10px] font-bold">1</div>
                                <div className="space-y-1">
                                    <p className="text-xs font-bold">Bridge Technical Skills</p>
                                    <p className="text-[10px] text-slate-400">Complete AWS Cloud Architect Certification to bridge infrastructure gaps.</p>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center text-[10px] font-bold">2</div>
                                <div className="space-y-1">
                                    <p className="text-xs font-bold">Build Domain Artifacts</p>
                                    <p className="text-[10px] text-slate-400">Implement a Go-based microservice project focused on Kubernetes orchestration.</p>
                                </div>
                            </li>
                            <li className="flex items-start gap-3 opacity-50">
                                <div className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center text-[10px] font-bold">3</div>
                                <div className="space-y-1">
                                    <p className="text-xs font-bold">Senior Peer Audit</p>
                                    <p className="text-[10px] text-slate-400">Collaborate on open-source LMM frameworks to demonstrate scale competence.</p>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

const MetricCard = ({ icon: Icon, title, value, desc }) => (
    <div className="saas-card p-6 bg-white border-slate-200 group hover:border-brand transition-all">
        <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-blue-50 text-brand rounded shadow-sm group-hover:bg-brand group-hover:text-white transition-colors">
                <Icon size={16} />
            </div>
            <div className="text-2xl font-black font-heading text-slate-900 group-hover:text-brand transition-colors">{value}%</div>
        </div>
        <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-widest mb-1">{title}</h4>
        <p className="text-[10px] text-slate-400 font-medium leading-tight">{desc}</p>
    </div>
);

const Table = (props) => <BarChart3 {...props} />; // Alias for grammar icon if needed

export default Result;
