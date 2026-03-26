import { Terminal, ShieldCheck, Mail, Globe, MapPin, Send } from 'lucide-react';

const About = () => {
    return (
        <div className="space-y-1 -mt-2 uppercase tracking-tighter">
            {/* Header Bar */}
            <div className="bg-slate-900 text-white px-4 py-2 flex items-center justify-between border-b border-slate-700">
                <div className="flex items-center gap-3">
                    <Terminal size={14} className="text-slate-500" />
                    <h1 className="text-[11px] font-black uppercase tracking-widest leading-none">System Architecture / Corporate Identity</h1>
                </div>
                <span className="text-[9px] font-mono text-slate-500">REV: 2026.1H</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-1">
                {/* Mission Statement */}
                <div className="lg:col-span-8 enterprise-card p-6 bg-white space-y-4">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                        <ShieldCheck size={14} className="text-slate-900" />
                        <h2 className="text-[11px] font-black text-slate-900">Platform Objective</h2>
                    </div>
                    <p className="text-[12px] font-bold text-slate-600 leading-tight normal-case text-justify">
                        ResumeIntel is an enterprise-grade Talent Intelligence Platform (TIP) engineered to automate technical and behavioral screening at scale. Our architecture leverages BERT-based transformer models for semantic skill mapping and binary eligibility decisioning, ensuring zero-bias recruitment pipelines for global organizations.
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                        <ValueItem label="Precision" val="99.4%" />
                        <ValueItem label="Latency" val="1.2s" />
                        <ValueItem label="Compliance" val="SOC2" />
                        <ValueItem label="Security" val="AES-256" />
                    </div>
                </div>

                {/* Tech Stack Matrix */}
                <div className="lg:col-span-4 enterprise-card bg-slate-900 text-white flex flex-col">
                    <div className="px-4 py-2 border-b border-slate-700 flex justify-between items-center">
                        <span className="text-[9px] font-black text-slate-500">Core Stack Mapping</span>
                    </div>
                    <div className="p-4 space-y-3 flex-grow">
                        <StackItem label="Intelligence Layer" val="FastAPI / GPT-4o" />
                        <StackItem label="Extraction Kernel" val="PyMuPDF / OCRv3" />
                        <StackItem label="Control Interface" val="React / Tailwind" />
                        <StackItem label="Audit Storage" val="PostgreSQL / Redis" />
                    </div>
                    <div className="p-3 bg-slate-800 text-[8px] text-center text-slate-500 font-black">
                        ENCRYPTED_NODE_ACCESS_ONLY
                    </div>
                </div>
            </div>

            {/* Operational Nodes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-1">
                <NodeBox title="Global Distribution" desc="Serving 12+ regions with localized recruitment taxonomies." />
                <NodeBox title="PII Masking" desc="Automated scrubbing of personal identifiers to ensure algorithmic fairness." />
                <NodeBox title="Historical Archiving" desc="Immutable evaluation trails for institutional compliance audits." />
            </div>
        </div>
    );
};

const ValueItem = ({ label, val }) => (
    <div className="space-y-0.5">
        <p className="text-[9px] font-black text-slate-400">{label}</p>
        <p className="text-sm font-black text-slate-900">{val}</p>
    </div>
);

const StackItem = ({ label, val }) => (
    <div className="flex justify-between items-end border-b border-slate-800 pb-1">
        <span className="text-[9px] font-black text-slate-500 tracking-tight">{label}</span>
        <span className="text-[10px] font-bold italic text-blue-400">{val}</span>
    </div>
);

const NodeBox = ({ title, desc }) => (
    <div className="enterprise-card p-4 bg-white flex flex-col gap-2 border-l-2 border-l-slate-900">
        <h3 className="text-[10px] font-black text-slate-900">{title}</h3>
        <p className="text-[9px] font-bold text-slate-500 leading-tight normal-case">{desc}</p>
    </div>
);

export default About;
