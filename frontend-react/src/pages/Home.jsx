import { useState, useEffect } from 'react';
import {
  ArrowRight,
  Bot,
  FileSearch,
  Gauge,
  Radar,
  Route,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users
} from 'lucide-react';
import { Link } from 'react-router-dom';

const differentiationPoints = [
  {
    title: 'Explainable ATS Decisions',
    desc: 'Every score includes plain-language reasoning so candidates and recruiters understand what to improve.',
    icon: ShieldCheck
  },
  {
    title: 'Role-Aware Matching',
    desc: 'Candidate and recruiter workflows are separated with focused dashboards, actions, and metrics.',
    icon: Users
  },
  {
    title: 'Career Roadmap Output',
    desc: 'Beyond scoring, the platform returns a 30/60/90 day skill-growth plan based on gaps.',
    icon: Route
  }
];

const workflow = [
  { step: 'Upload Resume + JD', icon: FileSearch },
  { step: 'AI Parsing + Skill Graph', icon: Bot },
  { step: 'Match Score + Gaps', icon: Radar },
  { step: 'Action Plan + Interview Prep', icon: TrendingUp }
];

const Home = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    setIsAuthenticated(localStorage.getItem('isAuthenticated') === 'true');
    setUserRole(localStorage.getItem('role'));
  }, []);

  const dashboardLink = userRole === 'candidate' ? '/dashboard' : '/admin';

  return (
    <div className="relative overflow-hidden py-10 md:py-14">
      <div className="pointer-events-none absolute -top-24 right-[-140px] h-80 w-80 rounded-full bg-cyan-200/40 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 left-[-120px] h-72 w-72 rounded-full bg-indigo-200/40 blur-3xl" />

      <section className="relative z-10 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-12 lg:items-center">
        <div className="space-y-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.25em] text-cyan-700">
            <Sparkles size={14} />
            Recruitment Intelligence Platform
          </div>

          <h1 className="max-w-2xl text-5xl font-black leading-[1.05] tracking-tight text-slate-900 md:text-6xl lg:text-7xl">
            Hire faster.
            <br />
            Coach smarter.
            <br />
            <span className="text-cyan-700">Prove every decision.</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">
            A professional AI platform for resume analysis, ATS readiness, role-fit scoring, and skill-gap coaching for both candidates and recruiters.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            {!isAuthenticated ? (
              <>
                <Link to="/signup" className="btn-primary flex items-center gap-2 px-8 py-3 text-xs font-black uppercase tracking-[0.16em]">
                  Launch Free Workspace <ArrowRight size={16} />
                </Link>
                <Link to="/login" className="btn-secondary px-8 py-3 text-xs font-black uppercase tracking-[0.16em]">
                  Sign In
                </Link>
              </>
            ) : (
              <Link to={dashboardLink} className="btn-primary flex items-center gap-2 px-8 py-3 text-xs font-black uppercase tracking-[0.16em]">
                Open {userRole === 'candidate' ? 'Candidate' : 'Recruiter'} Dashboard <ArrowRight size={16} />
              </Link>
            )}
          </div>
        </div>

        <div className="saas-card border-slate-200 bg-white/80 p-5 backdrop-blur-sm md:p-7">
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">Live Analysis Snapshot</p>
              <p className="mt-1 text-lg font-black text-slate-900">Backend Engineer - Candidate</p>
            </div>
            <div className="rounded-xl bg-emerald-50 px-3 py-2 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Fit Score</p>
              <p className="text-2xl font-black text-emerald-700">87%</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Metric title="ATS" value="92" icon={Gauge} />
            <Metric title="Skills" value="84" icon={Radar} />
            <Metric title="Clarity" value="90" icon={FileSearch} />
          </div>

          <div className="mt-5 rounded-xl border border-cyan-100 bg-cyan-50/60 p-4">
            <p className="text-[11px] font-black uppercase tracking-[0.16em] text-cyan-800">AI Recommendation</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              Add quantifiable backend outcomes and include cloud deployment projects to improve recruiter confidence.
            </p>
          </div>
        </div>
      </section>

      <section className="relative z-10 mt-16 md:mt-20">
        <div className="mb-6 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">
          <Bot size={15} />
          What Makes This Platform Different
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {differentiationPoints.map((item) => (
            <FeatureCard key={item.title} title={item.title} desc={item.desc} icon={item.icon} />
          ))}
        </div>
      </section>

      <section className="relative z-10 mt-16 rounded-2xl border border-slate-200 bg-white p-6 md:mt-20 md:p-8">
        <div className="mb-6 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">
          <Route size={15} />
          Product Workflow
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {workflow.map(({ step, icon: Icon }, index) => (
            <div key={step} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-cyan-700 shadow-sm">
                <Icon size={16} />
              </div>
              <p className="text-[11px] font-black uppercase tracking-[0.16em] text-slate-400">Step {index + 1}</p>
              <p className="mt-1 text-sm font-bold text-slate-800">{step}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const Metric = ({ title, value, icon: Icon }) => (
  <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
    <div className="mb-2 flex items-center justify-between text-slate-500">
      <span className="text-[10px] font-black uppercase tracking-wider">{title}</span>
      <Icon size={14} />
    </div>
    <p className="text-2xl font-black text-slate-900">{value}</p>
  </div>
);

const FeatureCard = ({ title, desc, icon: Icon }) => (
  <article className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-cyan-300">
    <div className="mb-4 inline-flex rounded-xl bg-cyan-50 p-3 text-cyan-700 transition-colors group-hover:bg-cyan-600 group-hover:text-white">
      <Icon size={20} />
    </div>
    <h3 className="text-lg font-black text-slate-900">{title}</h3>
    <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
  </article>
);

export default Home;
