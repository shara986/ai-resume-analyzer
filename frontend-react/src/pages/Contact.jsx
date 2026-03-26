import { Terminal, Mail, Globe, MapPin, Send, ShieldCheck, Phone, MessageSquare } from 'lucide-react';

const Contact = () => {
    return (
        <div className="space-y-1 -mt-2 uppercase tracking-tighter">
            {/* Header Bar */}
            <div className="bg-slate-900 text-white px-4 py-2 flex items-center justify-between border-b border-slate-700">
                <div className="flex items-center gap-3">
                    <Terminal size={14} className="text-slate-500" />
                    <h1 className="text-[11px] font-black uppercase tracking-widest leading-none">Communication Protocol / Support Terminals</h1>
                </div>
                <div className="flex items-center gap-4 text-[9px] text-slate-500 font-mono">
                    <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-green-500"></div> LIVE_SUPPORT</span>
                    <span>ZONE: UTC+0</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-1">
                {/* Contact Interface */}
                <div className="lg:col-span-8 enterprise-card bg-white overflow-hidden">
                    <div className="px-5 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <h2 className="text-[11px] font-black text-slate-900 flex items-center gap-2">
                            <Send size={14} /> Initialize Ticket Transmission
                        </h2>
                        <span className="text-[9px] font-black text-red-500">[PRIORITY_QUEUE_READY]</span>
                    </div>
                    <form className="p-6 grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-[9px] font-black text-slate-500">Identity Reference</label>
                            <input required type="text" placeholder="FULL_NAME" className="w-full bg-slate-50 border border-slate-200 p-2 text-[11px] font-mono focus:border-slate-900 outline-none" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[9px] font-black text-slate-500">Transmission Node (Email)</label>
                            <input required type="email" placeholder="ORG_EMAIL@CLIENT.COM" className="w-full bg-slate-50 border border-slate-200 p-2 text-[11px] font-mono focus:border-slate-900 outline-none" />
                        </div>
                        <div className="col-span-2 space-y-1">
                            <label className="text-[9px] font-black text-slate-500">Issue Category / Subject</label>
                            <select className="w-full bg-slate-50 border border-slate-200 p-2 text-[11px] font-mono focus:border-slate-900 outline-none">
                                <option>API_CONNECTIVITY_FAILURE</option>
                                <option>REPORT_RECOVERY_REQUEST</option>
                                <option>BILLING_AND_PROVISIONING</option>
                                <option>GENERAL_INTELLIGENCE_INQUIRY</option>
                            </select>
                        </div>
                        <div className="col-span-2 space-y-1">
                            <label className="text-[9px] font-black text-slate-500">Payload Description</label>
                            <textarea required rows="4" placeholder="DESCRIBE_ANOMALY_OR_REQUEST_HERE..." className="w-full bg-slate-50 border border-slate-200 p-2 text-[11px] font-mono focus:border-slate-900 outline-none resize-none"></textarea>
                        </div>
                        <div className="col-span-2">
                            <button type="submit" className="btn-primary w-full py-3 text-[11px] font-black uppercase tracking-[0.3em]">Transmit Data to Operations</button>
                        </div>
                    </form>
                </div>

                {/* Corporate Terminals Sidebar */}
                <div className="lg:col-span-4 space-y-1">
                    <ContactNode icon={Mail} label="Electronic Mail" val="HQ@RESUMEINTEL.COM" />
                    <ContactNode icon={Phone} label="Direct Line" val="+1 (800) AUDIT-LOG" />
                    <ContactNode icon={MapPin} label="Global HQ" val="SILICON_VALLEY_CA_USA" />

                    <div className="enterprise-card p-4 bg-slate-900 text-white flex-1 min-h-[140px] flex flex-col justify-between">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <ShieldCheck size={14} className="text-blue-500" />
                                <h3 className="text-[10px] font-black text-white">Encrypted Support</h3>
                            </div>
                            <p className="text-[10px] text-slate-500 leading-tight normal-case">
                                All support communications are logged and encrypted. For emergency system failure, use the direct paging system in the admin portal.
                            </p>
                        </div>
                        <div className="pt-4 flex items-center gap-2 text-[9px] font-mono text-slate-400">
                            <MessageSquare size={12} /> AVG_RESP_TIME: 14m
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const ContactNode = ({ icon: Icon, label, val }) => (
    <div className="enterprise-card p-4 bg-white flex items-center gap-4">
        <div className="p-2 bg-slate-50 border border-slate-100 rounded-sm">
            <Icon size={16} className="text-slate-900" />
        </div>
        <div>
            <p className="text-[9px] font-black text-slate-400 leading-none mb-1">{label}</p>
            <p className="text-[11px] font-black text-slate-900">{val}</p>
        </div>
    </div>
);

export default Contact;
