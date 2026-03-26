import { useState, useEffect } from 'react';
import {
    FileText,
    BarChart3,
    Compass,
    MessageSquare,
    TrendingUp,
    AlertCircle,
    CheckCircle2,
    Target,
    BookOpen,
    Zap,
    Download
} from 'lucide-react';

const CandidateDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [analysisLoading, setAnalysisLoading] = useState(false);
    const [file, setFile] = useState(null);
    const [jd, setJd] = useState('');

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:8000/candidate/dashboard', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const result = await response.json();
            if (response.ok) setData(result);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) return;

        setAnalysisLoading(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('job_description', jd);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:8000/candidate/analyze', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });
            if (response.ok) fetchDashboardData();
        } catch (err) {
            console.error(err);
        } finally {
            setAnalysisLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading Intelligence Audit...</div>;

    const profile = data?.profile;
    const roadmap = data?.roadmap;
    const roadmapPhases = roadmap?.phases || {};
    const roadmapSuggestions = roadmap?.suggestions || [];
    const isSuggestionMode = roadmap?.mode === "suggestions";

    return (
        <div className="max-w-7xl mx-auto p-6 font-body bg-[#F9FAFB] min-h-screen">
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-black font-heading text-slate-900 tracking-tight">
                        Candidate <span className="text-brand">Intelligence</span> Dashboard
                    </h1>
                    <p className="text-slate-500 font-medium">Elevating your career with explainable AI insights.</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
                    <Download size={18} /> Export Career Report
                </button>
            </header>

            {/* SECTION 0: UPLOAD & INPUT */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-8">
                <h2 className="text-lg font-black font-heading mb-4 flex items-center gap-2 text-slate-900">
                    <Zap size={20} className="text-brand" /> New Analysis
                </h2>
                <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Resume Upload</label>
                        <input
                            type="file"
                            onChange={(e) => setFile(e.target.files[0])}
                            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-bold file:bg-blue-50 file:text-brand hover:file:bg-blue-100 transition-all border border-slate-200 rounded-md p-2"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Target Job Description</label>
                        <textarea
                            value={jd}
                            onChange={(e) => setJd(e.target.value)}
                            placeholder="Paste the JD here for precise matching..."
                            className="w-full h-12 p-2 border border-slate-200 rounded-md text-sm focus:ring-brand focus:border-brand"
                        />
                    </div>
                    <div className="md:col-span-2">
                        <button
                            type="submit"
                            disabled={analysisLoading}
                            className="w-full bg-brand hover:bg-brand-hover text-white py-3 rounded-lg font-black font-heading uppercase tracking-widest transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50"
                        >
                            {analysisLoading ? 'AI Engine Processing...' : 'Execute Intelligent Analysis'}
                        </button>
                    </div>
                </form>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* SECTION 1: ATS & Eligibility */}
                <div className="lg:col-span-1 space-y-8">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                        <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <Target size={16} /> ATS & Eligibility
                        </h2>
                        <div className="text-center py-6">
                            <div className="inline-flex items-center justify-center w-32 h-32 rounded-full border-8 border-blue-50 mb-4 relative">
                                <span className="text-4xl font-black text-slate-900">{profile?.last_analysis_score || 0}%</span>
                            </div>
                            <div className={`mt-4 px-4 py-2 rounded-full inline-flex items-center gap-2 text-sm font-bold ${profile?.eligibility_status === 'Eligible' ? 'bg-emerald-50 text-emerald-600' :
                                profile?.eligibility_status?.includes('Partially') ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'
                                }`}>
                                {profile?.eligibility_status === 'Eligible' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                                {profile?.eligibility_status || 'No Analysis Yet'}
                            </div>
                        </div>
                    </div>

                    {/* Previous Analysis History */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                        <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Analysis History</h2>
                        <div className="space-y-4">
                            {data?.history?.slice(0, 3).map((item, i) => (
                                <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                                    <span className="text-xs font-bold text-slate-600">{new Date(item.created_at).toLocaleDateString()}</span>
                                    <span className="text-sm font-black text-brand">{item.ats_score}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* SEC 2 & 3: Score Breakdown & Recommendations */}
                <div className="lg:col-span-2 space-y-8">
                    {/* SECTION 2: Score Breakdown */}
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                        <h2 className="text-lg font-black font-heading mb-6 flex items-center gap-2 text-slate-900">
                            <BarChart3 size={20} className="text-brand" /> Explainable AI Breakdown
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {[
                                { label: 'Skill Density', val: 85 },
                                { label: 'Experience Alignment', val: 70 },
                                { label: 'Industry Integrity', val: 95 },
                                { label: 'Portfolio Impact', val: 60 }
                            ].map((item, i) => (
                                <div key={i}>
                                    <div className="flex justify-between text-xs font-bold mb-1 uppercase text-slate-500">
                                        <span>{item.label}</span>
                                        <span>{item.val}%</span>
                                    </div>
                                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-brand transition-all" style={{ width: `${item.val}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* SECTION 3: Career Recommendations */}
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                        <h2 className="text-lg font-black font-heading mb-6 flex items-center gap-2 text-slate-900">
                            <Compass size={20} className="text-brand" /> Career Recommendations
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {data?.recommendations?.map((rec, i) => (
                                <div key={i} className="p-4 border border-slate-100 rounded-xl hover:border-brand/30 hover:shadow-md transition-all group">
                                    <div className="flex justify-between mb-2">
                                        <h3 className="font-bold text-slate-900">{rec.recommended_role}</h3>
                                        <span className="text-brand text-xs font-black">{rec.match_percentage}% Match</span>
                                    </div>
                                    <p className="text-xs text-slate-500 leading-relaxed">{rec.explanation}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* SECTION 4: Interview Preparation */}
                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                        <h2 className="text-lg font-black font-heading mb-6 flex items-center gap-2 text-slate-900">
                            <MessageSquare size={20} className="text-brand" /> Interview Question Generator
                        </h2>
                        <div className="space-y-4">
                            {data?.interview_questions?.technical?.slice(0, 3).map((q, i) => (
                                <div key={i} className="flex gap-4 p-4 bg-slate-50 rounded-xl">
                                    <div className="bg-white w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black text-brand shadow-sm">Q{i + 1}</div>
                                    <p className="text-sm text-slate-700 font-medium">{q}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* SECTION 5: Personalized Career Growth Plan */}
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                        <h2 className="text-lg font-black font-heading mb-6 flex items-center gap-2 text-slate-900">
                            <TrendingUp size={20} className="text-brand" /> Personalized Career Growth Plan
                        </h2>
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
                            Target Role: <span className="text-slate-700">{roadmap?.target_role || "Professional"}</span>
                        </div>
                        {roadmap?.motivation_message && (
                            <div className="mb-4 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                                {roadmap.motivation_message}
                            </div>
                        )}
                        {isSuggestionMode ? (
                            <div className="space-y-3">
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Optional Improvements</h3>
                                <div className="flex flex-wrap gap-2">
                                    {roadmapSuggestions.length ? roadmapSuggestions.map((item, i) => (
                                        <span key={i} className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg border border-slate-200">{item}</span>
                                    )) : (
                                        <span className="text-xs text-slate-500">No critical improvements required.</span>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="border border-slate-100 rounded-xl p-4">
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Phase 1: Skills to Learn</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {(roadmapPhases?.phase_1?.skills || []).map((skill, i) => (
                                            <span key={i} className="px-3 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-lg border border-amber-100">{skill}</span>
                                        ))}
                                    </div>
                                    {roadmapPhases?.phase_1?.concepts?.length ? (
                                        <p className="text-xs text-slate-500 mt-3">{roadmapPhases.phase_1.concepts.join(" | ")}</p>
                                    ) : null}
                                </div>
                                <div className="border border-slate-100 rounded-xl p-4">
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Phase 2: Practical Projects</h3>
                                    <div className="space-y-2">
                                        {(roadmapPhases?.phase_2?.mini_projects || []).map((proj, i) => (
                                            <div key={i} className="flex items-start gap-3">
                                                <div className="mt-1"><BookOpen size={16} className="text-slate-300" /></div>
                                                <div>
                                                    <h4 className="text-sm font-bold text-slate-800">{proj.title}</h4>
                                                    <p className="text-xs text-slate-500">{proj.description}</p>
                                                </div>
                                            </div>
                                        ))}
                                        {roadmapPhases?.phase_2?.major_project ? (
                                            <div className="flex items-start gap-3">
                                                <div className="mt-1"><BookOpen size={16} className="text-slate-300" /></div>
                                                <div>
                                                    <h4 className="text-sm font-bold text-slate-800">{roadmapPhases.phase_2.major_project.title}</h4>
                                                    <p className="text-xs text-slate-500">{roadmapPhases.phase_2.major_project.description}</p>
                                                </div>
                                            </div>
                                        ) : null}
                                        {roadmapPhases?.phase_2?.notes?.length ? (
                                            <p className="text-xs text-slate-500 mt-2">{roadmapPhases.phase_2.notes.join(" | ")}</p>
                                        ) : null}
                                    </div>
                                </div>
                                <div className="border border-slate-100 rounded-xl p-4">
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Phase 3: Certifications</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {(roadmapPhases?.phase_3?.certifications || []).map((cert, i) => (
                                            <span key={i} className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-lg border border-blue-100">{cert}</span>
                                        ))}
                                    </div>
                                    {roadmapPhases?.phase_3?.platforms?.length ? (
                                        <p className="text-xs text-slate-500 mt-3">{roadmapPhases.phase_3.platforms.join(" | ")}</p>
                                    ) : null}
                                </div>
                                <div className="border border-slate-100 rounded-xl p-4">
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Phase 4: Timeline</h3>
                                    <p className="text-xs text-slate-600">4 weeks -> Skill foundation</p>
                                    <p className="text-xs text-slate-600">4 weeks -> Projects</p>
                                    <p className="text-xs text-slate-600">{roadmapPhases?.phase_4?.timeline?.advanced_weeks || "2-4"} weeks -> Advanced & interview prep</p>
                                    <p className="text-xs text-slate-500 mt-3">Total: {roadmapPhases?.phase_4?.timeline?.total_weeks || "8-12"} weeks structured plan</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CandidateDashboard;
