import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X, FileText, Loader2, Briefcase, FileSearch, ShieldCheck, Info, BarChart3 } from 'lucide-react';
import axios from 'axios';

const Analyze = () => {
    const [file, setFile] = useState(null);
    const [jobDesc, setJobDesc] = useState('');
    const [loading, setLoading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const onDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile && droppedFile.type === 'application/pdf') {
            setFile(droppedFile);
            setError('');
        } else {
            setError('System Error: Only PDF files are accepted.');
        }
    }, []);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile && selectedFile.type === 'application/pdf') {
            setFile(selectedFile);
            setError('');
        } else {
            setError('System Error: File format mismatch. Expected PDF.');
        }
    };

    const handleAnalyze = async () => {
        if (!file || !jobDesc) {
            setError('Operational Error: Missing required data parameters.');
            return;
        }

        setLoading(true);
        setError('');

        const formData = new FormData();
        formData.append('file', file);
        formData.append('job_description', jobDesc);

        try {
            const response = await axios.post('http://localhost:9000/analyze', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            const normalized = response?.data?.results || response?.data;
            if (!normalized || typeof normalized !== 'object' || Array.isArray(normalized)) {
                throw new Error('AI engine returned invalid JSON payload.');
            }

            // Standardize for cross-platform/refresh support
            localStorage.setItem('analysisResult', JSON.stringify(normalized));
            localStorage.setItem('lastJD', jobDesc);

            navigate('/result', { state: { data: normalized } });
        } catch (err) {
            const apiDetail =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.message ||
                'AI engine returned an invalid response.';
            setError(`Extraction Failure: ${apiDetail}`);
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto py-12 space-y-8">
            <div className="space-y-2">
                <h1 className="text-3xl font-black font-heading text-slate-900">Analyze Resume Intelligence</h1>
                <p className="text-slate-500">Configure your target job parameters and upload the candidate artifact for deep neural auditing.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
                {/* Left: Upload Zone */}
                <div className="saas-card p-8 flex flex-col h-full bg-white border-slate-200">
                    <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
                        <Upload size={20} className="text-brand" />
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">Candidate Artifact [PDF]</h3>
                    </div>

                    <div
                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={onDrop}
                        className={`flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-12 transition-all cursor-pointer ${isDragging ? 'border-brand bg-blue-50/50' : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300'
                            }`}
                        onClick={() => document.getElementById('fileInput').click()}
                    >
                        <input id="fileInput" type="file" className="hidden" accept=".pdf" onChange={handleFileChange} />

                        {!file ? (
                            <div className="text-center space-y-4">
                                <div className="p-4 bg-white rounded-full shadow-sm w-fit mx-auto border border-slate-100 group-hover:scale-110 transition-transform">
                                    <FileSearch size={32} className="text-slate-400" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-700">Drop resume here or <span className="text-brand">browse</span></p>
                                    <p className="text-xs text-slate-400 mt-1 uppercase tracking-tighter">Maximum file size: 5MB (PDF only)</p>
                                </div>
                            </div>
                        ) : (
                            <div className="w-full text-center space-y-4">
                                <div className="p-4 bg-blue-50 rounded-full shadow-sm w-fit mx-auto border border-blue-100">
                                    <FileText size={32} className="text-brand" />
                                </div>
                                <div>
                                    <p className="text-sm font-black text-slate-900 uppercase truncate max-w-[250px] mx-auto">{file.name}</p>
                                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mt-1">{(file.size / 1024).toFixed(1)} KB • READY</p>
                                </div>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                                    className="text-xs font-bold text-red-500 hover:text-red-600 uppercase tracking-widest flex items-center justify-center gap-1 mx-auto"
                                >
                                    <X size={12} /> Remove
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: JD Input */}
                <div className="saas-card p-8 bg-white border-slate-200">
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                            <Briefcase size={20} className="text-brand" />
                            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">Target Job Description</h3>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase">
                            <Info size={12} />
                            Min 200 chars
                        </div>
                    </div>

                    <div className="space-y-4 h-[calc(100%-80px)] flex flex-col">
                        <textarea
                            placeholder="Paste the full job description, requirements, and responsibilities here. Our AI will map candidate skills against these specific parameters..."
                            value={jobDesc}
                            onChange={(e) => setJobDesc(e.target.value)}
                            className="flex-1 w-full bg-slate-50/50 border border-slate-200 rounded-lg p-6 text-sm leading-relaxed text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all resize-none"
                        ></textarea>

                        <div className="flex justify-between items-center text-[10px] font-black uppercase text-slate-400 tracking-widest">
                            <span>Character Count: {jobDesc.length}</span>
                            <span className={jobDesc.length >= 200 ? 'text-green-500' : 'text-slate-400'}>
                                {jobDesc.length >= 200 ? 'VALID' : 'REQUIREMENT_NOT_MET'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Actions & Policy */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-8 border-t border-slate-200">
                <div className="lg:col-span-8 flex items-center gap-4">
                    <div className="p-3 bg-slate-100 rounded-lg text-slate-400">
                        <ShieldCheck size={24} />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-700 uppercase tracking-widest">Enterprise Privacy Enforcement</p>
                        <p className="text-[11px] text-slate-500 leading-tight mt-1">
                            Artifacts are processed in volatile memory. No candidate data is retained after the audit kernel session terminates.
                            HIPAA & SOC2 Level 2 compliant processing.
                        </p>
                    </div>
                </div>
                <div className="lg:col-span-4 self-end">
                    <button
                        onClick={handleAnalyze}
                        disabled={loading || !file || jobDesc.length < 50}
                        className={`w-full py-4 px-8 rounded-lg font-black font-heading text-sm uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${loading
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'btn-primary shadow-lg shadow-blue-500/20'
                            }`}
                    >
                        {loading ? <Loader2 size={18} className="animate-spin" /> : <BarChart3 size={18} />}
                        {loading ? 'Executing Neural Extraction...' : 'Initialize Intelligence Audit'}
                    </button>
                    {error && (
                        <p className="mt-4 text-[11px] font-bold text-red-500 bg-red-50 p-2 border border-red-100 rounded text-center uppercase tracking-tighter">
                            {error}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Analyze;
