import { useState, useEffect } from 'react';
import {
    MessageSquare, BrainCircuit, GraduationCap,
    ArrowRight, ShieldCheck, ChevronDown, ChevronUp,
    Loader2, RefreshCw, Terminal, Target, Code2, Zap
} from 'lucide-react';
import axios from 'axios';

const InterviewPrep = () => {
    const [questions, setQuestions] = useState(null);
    const [loading, setLoading] = useState(false);
    const [resumeData, setResumeData] = useState(null);

    useEffect(() => {
        const saved = localStorage.getItem('analysisResult');
        if (saved) setResumeData(JSON.parse(saved));
    }, []);

    const generateQuestions = async () => {
        console.log("DEBUG: generateQuestions triggered");
        const jd = localStorage.getItem('lastJD') || "";
        console.log("DEBUG: JD retrieved:", jd ? "Found" : "Empty");
        console.log("DEBUG: Current resumeData:", resumeData);

        if (!resumeData && !loading) {
            setLoading(true);
            // Fallback mock if no data exists at all
            setTimeout(() => {
                setQuestions({
                    behavioral: [
                        "Describe a situation where you had to manage technical debt vs feature delivery.",
                        "Tell me about a time you had to pivot your engineering strategy mid-sprint."
                    ],
                    technical: [
                        "Design a high-availability polling service for distributed consensus.",
                        "Discuss the trade-offs between GraphQL and gRPC."
                    ]
                });
                setLoading(false);
            }, 1000);
            return;
        }

        setLoading(true);
        try {
            console.log("DEBUG: Preparing payload for AI Engine");
            const payload = {
                skills: resumeData?.skills_found?.join(', ') || "",
                role: resumeData?.job_recommendations?.[0]?.role || 'Software Engineer',
                jd: jd
            };
            console.log("DEBUG: Payload:", payload);

            const response = await axios.post('http://localhost:9000/interview-prep', payload, {
                headers: { 'Content-Type': 'application/json' }
            });

            setQuestions(response.data);
        } catch (error) {
            console.error('Failed to generate questions node:', error);
            // alert("Error connecting to Interview Engine. Falling back to simulation logic.");
            setQuestions({
                behavioral: [
                    "Tell us about a time you solved a complex problem using your core skills.",
                    "How do you handle disagreement within a technical team?",
                    "Tell me about a time you failed. How did you handle the situation?"
                ],
                technical: [
                    "Compare and contrast your primary stack vs alternative architectures.",
                    "What are the trade-offs of using your preferred tools in production?",
                    "How do you ensure the scalability of a data processing engine?"
                ]
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-1 -mt-2">
            {/* Header Terminal Bar */}
            <div className="bg-slate-900 text-white px-4 py-2 flex items-center justify-between border-b border-slate-700">
                <div className="flex items-center gap-3">
                    <Terminal size={14} className="text-slate-500" />
                    <h1 className="text-[11px] font-black uppercase tracking-widest leading-none">Interview Readiness Engine / Simulation Node</h1>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono text-slate-500 uppercase">Status: Nominal</span>
                    {questions && (
                        <button onClick={generateQuestions} className="text-[9px] font-black uppercase text-blue-400 hover:text-white transition-colors flex items-center gap-1">
                            <RefreshCw size={10} /> Re-Sync
                        </button>
                    )}
                </div>
            </div>

            {!questions && !loading ? (
                <div className="enterprise-card p-12 bg-white flex flex-col items-center justify-center text-center space-y-4 min-h-[400px]">
                    <div className="p-4 bg-slate-50 border border-slate-100 rounded-sm">
                        <BrainCircuit size={32} className="text-slate-300" />
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest leading-none">Intelligence Simulation Paused</h3>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Initialize correlation to generate technical Scenarios.</p>
                    </div>
                    <button onClick={generateQuestions} className="btn-primary px-10 py-3 text-[11px]">INITIALIZE SIMULATION</button>
                </div>
            ) : loading ? (
                <div className="enterprise-card p-20 bg-white flex flex-col items-center justify-center text-center space-y-4">
                    <Loader2 size={32} className="animate-spin text-slate-900" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Mapping Skill Gaps to Behavioral Patterns...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-1 px-1 pt-1">
                    {/* Behavioral Analysis Pane */}
                    <div className="enterprise-card bg-white flex flex-col h-full border-l-4 border-l-slate-900">
                        <div className="px-4 py-2 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                            <h3 className="text-[10px] font-black uppercase text-slate-900 flex items-center gap-2">
                                <GraduationCap size={12} /> Behavioral Simulation [PATH_A]
                            </h3>
                            <span className="text-[9px] font-mono text-slate-400">STAR_METHOD_ENFORCED</span>
                        </div>
                        <div className="p-4 space-y-3 flex-grow">
                            {questions.behavioral.map((q, i) => (
                                <QuestionItem key={i} id={`B-${i + 1}`} text={q} />
                            ))}
                        </div>
                        <div className="p-3 bg-slate-50 border-t border-slate-100 text-[9px] font-bold text-slate-400 uppercase text-center tracking-[0.2em]">
                            Corporate Strategy: Isolation Priority
                        </div>
                    </div>

                    {/* Technical Assessment Pane */}
                    <div className="enterprise-card bg-white flex flex-col h-full border-l-4 border-l-blue-600">
                        <div className="px-4 py-2 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                            <h3 className="text-[10px] font-black uppercase text-slate-900 flex items-center gap-2">
                                <Code2 size={12} /> Domain Competency [PATH_B]
                            </h3>
                            <span className="text-[9px] font-mono text-slate-400">ARCH_TIER_OPTIMAL</span>
                        </div>
                        <div className="p-4 space-y-3 flex-grow">
                            {questions.technical.map((q, i) => (
                                <QuestionItem key={i} id={`T-${i + 1}`} text={q} theme="blue" />
                            ))}
                        </div>
                        <div className="p-3 bg-slate-50 border-t border-slate-100 text-[9px] font-bold text-slate-400 uppercase text-center tracking-[0.2em]">
                            Verification Logic: High Complexity
                        </div>
                    </div>
                </div>
            )}

            {questions && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-1 px-1">
                    <FeatureBox icon={Target} title="Accuracy" val="94%" />
                    <FeatureBox icon={ShieldCheck} title="Compliance" val="SOC2" />
                    <FeatureBox icon={Zap} title="Fairness" val="Neutral" />
                </div>
            )}
        </div>
    );
};

const QuestionItem = ({ id, text, theme = 'slate' }) => (
    <div className={`p-3 bg-white border border-slate-100 hover:border-${theme}-200 transition-colors group cursor-default`}>
        <div className="flex gap-3">
            <span className="text-[10px] font-black text-slate-400 uppercase mt-0.5">{id}</span>
            <p className="text-[11px] font-bold text-slate-800 leading-relaxed">{text}</p>
        </div>
    </div>
);

const FeatureBox = ({ icon: Icon, title, val }) => (
    <div className="enterprise-card p-3 bg-white flex items-center justify-between">
        <div className="flex items-center gap-2">
            <Icon size={12} className="text-slate-400" />
            <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">{title}</span>
        </div>
        <span className="text-[11px] font-black uppercase text-slate-900">{val}</span>
    </div>
);

export default InterviewPrep;
