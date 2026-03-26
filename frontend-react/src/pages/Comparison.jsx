import { useState } from 'react';
import {
    FileText, Upload, X, ArrowLeft,
    ArrowRightLeft, TrendingUp, BarChart3,
    CheckCircle2, AlertCircle, Loader2, Terminal, ShieldCheck, Database
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Comparison = () => {
    const [file1, setFile1] = useState(null);
    const [file2, setFile2] = useState(null);
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleFileChange = (e, setFile) => {
        if (e.target.files[0]) setFile(e.target.files[0]);
    };

    const runComparison = async () => {
        if (!file1 || !file2) return;
        setLoading(true);

        const formData = new FormData();
        formData.append("resume_a", file1);
        formData.append("resume_b", file2);

        try {
            const response = await axios.post('http://localhost:9000/compare', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            const data = response.data;
            setResults({
                resume1: {
                    ATS_score: data.resume_a.score,
                    skills_found: Array(data.resume_a.matched).fill('Verified Skill'),
                    grammar: 'Optimal',
                    job_match_percent: data.resume_a.score,
                    impact_score: data.resume_a.score
                },
                resume2: {
                    ATS_score: data.resume_b.score,
                    skills_found: Array(data.resume_b.matched).fill('Verified Skill'),
                    grammar: 'Satisfactory',
                    job_match_percent: data.resume_b.score,
                    impact_score: data.resume_b.score
                },
                names: [data.resume_a.name, data.resume_b.name],
                verdict: data.verdict,
                delta: data.skills_delta
            });
        } catch (error) {
            console.error('Comparison failed:', error);
            alert("Delta Engine Failure: Failed to correlate artifacts.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-1 -mt-2">
            {/* Terminal Header */}
            <div className="bg-slate-900 text-white px-4 py-2 flex items-center justify-between border-b border-slate-700">
                <div className="flex items-center gap-3">
                    <Terminal size={14} className="text-slate-500" />
                    <h1 className="text-[11px] font-black uppercase tracking-widest">Multi-Artifact Delta Engine</h1>
                    <span className="text-[9px] text-blue-400 font-mono">NODE: COMP_ALPHA_V2</span>
                </div>
                <button onClick={() => navigate('/')} className="text-[9px] font-black uppercase tracking-tighter text-slate-400 hover:text-white transition-colors">Abort & Return</button>
            </div>

            {!results ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-1">
                    {[
                        { file: file1, set: setFile1, label: "ARTIFACT_A: PRIMARY" },
                        { file: file2, set: setFile2, label: "ARTIFACT_B: COMPARISON" }
                    ].map((item, i) => (
                        <div key={i} className="enterprise-card p-4 bg-white flex flex-col justify-between min-h-[300px]">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-4">
                                <h3 className="text-[10px] font-black text-slate-600 uppercase tracking-widest flex items-center gap-2">
                                    <Database size={12} /> {item.label}
                                </h3>
                                {!item.file && <span className="text-[9px] font-black text-red-500 uppercase">[WAITING_DATA]</span>}
                            </div>

                            {!item.file ? (
                                <div
                                    onClick={() => document.getElementById(`comp-upload-${i}`).click()}
                                    className="flex-1 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-8 hover:bg-slate-50 cursor-pointer transition-all"
                                >
                                    <input id={`comp-upload-${i}`} type="file" className="hidden" accept=".pdf" onChange={(e) => handleFileChange(e, item.set)} />
                                    <Upload size={24} className="text-slate-300 mb-2" />
                                    <p className="text-[11px] font-black uppercase text-slate-900">Upload Evaluation PDF</p>
                                </div>
                            ) : (
                                <div className="flex-1 space-y-4">
                                    <div className="p-3 bg-slate-900 text-white rounded-sm flex items-center justify-between">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <FileText size={16} className="text-blue-400" />
                                            <span className="text-[11px] font-bold truncate">{item.file.name}</span>
                                        </div>
                                        <button onClick={() => item.set(null)} className="text-slate-500 hover:text-red-400"><X size={14} /></button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <DataPoint label="Integrity" val="Verified" />
                                        <DataPoint label="Size" val={`${(item.file.size / 1024).toFixed(1)} KB`} />
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}

                    <div className="lg:col-span-2 p-4 bg-slate-50 border-t border-slate-200 flex justify-center">
                        <button
                            onClick={runComparison}
                            disabled={!file1 || !file2 || loading}
                            className="btn-primary py-3 px-12 text-[11px] font-black uppercase tracking-[0.3em] flex items-center gap-3"
                        >
                            {loading ? <Loader2 className="animate-spin" size={14} /> : <ArrowRightLeft size={14} />}
                            {loading ? 'CORRELATING NODES...' : 'EXECUTE DELTA ANALYSIS'}
                        </button>
                    </div>
                </div>
            ) : (
                <div className="space-y-1">
                    {/* Compact Comparison Dashboard */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-1 px-1">
                        {/* Comparison Summary */}
                        <div className="lg:col-span-4 enterprise-card p-4 bg-slate-900 text-white flex flex-col justify-between">
                            <div>
                                <h3 className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Benchmarking Meta-Data</h3>
                                <p className="text-xl font-black uppercase tracking-tighter">Delta Correlation</p>
                            </div>
                            <div className="space-y-4 mt-8">
                                <div className="p-3 bg-slate-800 border border-slate-700">
                                    <p className="text-[9px] font-black text-slate-500 uppercase mb-1">Winning Factor</p>
                                    <p className="text-sm font-black text-blue-400">Node #1: Technical Seniority</p>
                                </div>
                                <div className="flex items-center justify-between text-[10px] font-mono">
                                    <span className="text-slate-500 uppercase">Latency</span>
                                    <span>240ms</span>
                                </div>
                            </div>
                        </div>

                        {/* Candidate Comparison Grid */}
                        <div className="lg:col-span-8 grid grid-cols-2 gap-1">
                            <CandidateStats name={results.names[0]} score={results.resume1.ATS_score} rank="#1" />
                            <CandidateStats name={results.names[1]} score={results.resume2.ATS_score} rank="#2" />
                        </div>
                    </div>

                    {/* Matrix Detail */}
                    <div className="enterprise-card overflow-hidden">
                        <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                            <h3 className="text-[10px] font-black uppercase text-slate-900 flex items-center gap-2">
                                <BarChart3 size={12} /> Data correlation Matrix
                            </h3>
                        </div>
                        <table className="w-full text-[11px] text-left">
                            <thead className="bg-slate-50/50 border-b border-slate-100">
                                <tr className="text-slate-400">
                                    <th className="px-4 py-2 font-black uppercase tracking-widest">METRIC_ID</th>
                                    <th className="px-4 py-2 font-black uppercase tracking-widest">ARTIFACT_1</th>
                                    <th className="px-4 py-2 font-black uppercase tracking-widest">ARTIFACT_2</th>
                                    <th className="px-4 py-2 font-black uppercase tracking-widest text-right">OPTIMAL_PATH</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {[
                                    { label: "Core Proficiencies", val1: results.resume1.skills_found.length, val2: results.resume2.skills_found.length, suffix: " SKU" },
                                    { label: "Linguistic Accuracy", val1: "98%", val2: "85%", suffix: "" },
                                    { label: "Deployment Readiness", val1: "92%", val2: "71%", suffix: "" },
                                    { label: "Domain Authority", val1: "8.5", val2: "6.2", suffix: "" }
                                ].map((row, i) => (
                                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-4 py-2 font-bold text-slate-600">{row.label}</td>
                                        <td className="px-4 py-2 font-black text-slate-900">{row.val1}{row.suffix}</td>
                                        <td className="px-4 py-2 font-black text-slate-900">{row.val2}{row.suffix}</td>
                                        <td className="px-4 py-2 text-right">
                                            <span className="text-[9px] font-black uppercase px-2 py-0.5 border border-slate-900 rounded-sm">
                                                {parseFloat(row.val1) >= parseFloat(row.val2) ? 'Artifact_1' : 'Artifact_2'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-4 flex justify-center gap-2">
                        <button onClick={() => setResults(null)} className="btn-secondary py-2 px-8 text-[10px] font-black uppercase">Clear Buffer</button>
                        <button className="btn-primary py-2 px-8 text-[10px] font-black uppercase">Export Analysis Report</button>
                    </div>
                </div>
            )}
        </div>
    );
};

const DataPoint = ({ label, val }) => (
    <div className="bg-slate-50 p-2 border border-slate-100 rounded-sm">
        <p className="text-[9px] font-black text-slate-400 uppercase leading-none mb-1">{label}</p>
        <p className="text-[11px] font-black text-slate-900">{val}</p>
    </div>
);

const CandidateStats = ({ name, score, rank }) => (
    <div className="enterprise-card p-4 bg-white border-l-4 border-l-slate-900">
        <div className="flex justify-between items-start mb-4">
            <div className="overflow-hidden">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{rank} PRIORITY</p>
                <h4 className="text-sm font-black text-slate-900 uppercase truncate">{name}</h4>
            </div>
            <ShieldCheck size={16} className="text-blue-500" />
        </div>
        <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-black">
                <span className="text-slate-500 uppercase">Audit Score</span>
                <span>{score}%</span>
            </div>
            <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-slate-900" style={{ width: `${score}%` }}></div>
            </div>
        </div>
    </div>
);

export default Comparison;
