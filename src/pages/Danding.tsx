import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Bot, ArrowRight, CheckCircle2, Send, ListTodo, BarChart3, ArrowDownLeft } from 'lucide-react';

const features = [
  { icon: Mail, title: 'Email Inbox', desc: 'Your Gmail, cleaned up. Client messages surfaced automatically.', metric: '5 min setup' },
  { icon: ListTodo, title: 'Action Items', desc: 'AI pulls scope, budget, timeline from every email into tasks.', metric: 'Auto-generated' },
  { icon: Send, title: 'Draft Replies', desc: 'Proposal drafts ready to review, edit, and send in one click.', metric: 'One click' },
  { icon: BarChart3, title: 'Analytics', desc: 'Hours reclaimed, emails processed, proposals sent — all measured.', metric: 'Real-time' }
];

const steps = [
  { num: '01', title: 'Connect Gmail', desc: 'One-click OAuth. We never see your password.', icon: Mail },
  { num: '02', title: 'AI Reads Everything', desc: 'Scope, budget, urgency — extracted from every client email.', icon: Bot },
  { num: '03', title: 'You Review & Send', desc: 'Drafts and tasks appear. You approve. Done.', icon: Send },
];

export default function Landing() {
  const [heroEmail, setHeroEmail] = useState('');
  const [ctaEmail, setCtaEmail] = useState('');
  const [heroStatus, setHeroStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [ctaStatus, setCtaStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const submitEmail = async (email: string) => {
    setHeroStatus('loading'); setErrorMsg('');
    try {
      const res = await fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, name: null }) });
      const data = await res.json();
      if (!res.ok && res.status !== 409) throw new Error(data.error);
      setHeroStatus('success'); setHeroEmail('');
    } catch (e: any) { setHeroStatus('error'); setErrorMsg(e.message || 'Something went wrong.'); }
  };

  const submitCta = async () => {
    setCtaStatus('loading');
    try {
      const r = await fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: ctaEmail }) });
      if (!r.ok && r.status !== 409) throw new Error();
      setCtaStatus('success'); setCtaEmail('');
    } catch { setCtaStatus('error'); setTimeout(() => setCtaStatus('idle'), 2000); }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white overflow-x-hidden selection:bg-indigo-500/30">
      {/* Grid background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.025]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)', backgroundSize: '64px 64px' }} />
      {/* Ambient glows */}
      <div className="fixed top-[-200px] left-[-100px] w-[800px] h-[800px] rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.06), transparent 65%)' }} />
      <div className="fixed bottom-[-150px] right-[-100px] w-[700px] h-[700px] rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.04), transparent 65%)' }} />

      {/* NAV */}
      <nav className="relative z-50 flex items-center justify-between px-6 lg:px-10 py-4 max-w-7xl mx-auto">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center group-hover:bg-white/[0.06] transition-colors">
            <Bot className="w-[18px] h-[18px]" style={{ color: '#818cf8' }} />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-white/90">Freelancer<span style={{ color: '#818cf8' }}> AI</span> Ops</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link to="/dashboard" className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-white/40 hover:text-white/70 transition-colors rounded-lg hover:bg-white/[0.03]">Demo <ArrowDownLeft className="w-3.5 h-3.5" /></Link>
          <a href="#waitlist" className="px-4 py-2 text-[13px] font-semibold rounded-lg bg-white text-black hover:bg-white/90 transition-colors shadow-sm shadow-white/10">Get Access</a>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative z-10 pt-16 sm:pt-24 pb-20 sm:pb-28 px-6">
        <div className="max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[12px] font-medium tracking-wide uppercase" style={{ background: 'rgba(99,102,241,0.07)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.1)' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" /> Now accepting early access
            </span>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.05 }} className="text-4xl sm:text-5xl lg:text-[68px] font-bold tracking-tight leading-[1.06] mb-6">
            Stop copy-pasting{' '}
            <span style={{ backgroundImage: 'linear-gradient(135deg,#818cf8,#38bdf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>client emails.</span>
            <br /><span className="text-white">Start automating.</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.12 }} className="text-base sm:text-lg text-white/40 max-w-xl leading-relaxed mb-10">
            Freelancer AI Ops reads your Gmail, extracts action items, and drafts replies — so you can focus on work that actually pays.
          </motion.p>

          <motion.div id="waitlist" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="max-w-lg">
            {heroStatus === 'success' ? (
              <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-3 p-4 rounded-xl border border-emerald-500/15 bg-emerald-500/[0.03]">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <p className="text-sm text-emerald-300 font-medium">You are on the list. We will be in touch soon.</p>
              </motion.div>
            ) : (
              <form onSubmit={e => { e.preventDefault(); submitEmail(heroEmail); }} className="space-y-3">
                <div className="flex gap-2 p-1.5 rounded-xl bg-white/[0.02] border border-white/[0.06] focus-within:border-indigo-500/30 transition-colors">
                  <input type="email" required value={heroEmail} onChange={e => setHeroEmail(e.target.value)} placeholder="you@company.com" className="flex-1 px-4 py-3 bg-transparent text-white placeholder-white/25 text-[15px] focus:outline-none" />
                  <button type="submit" disabled={heroStatus === 'loading'} className="shrink-0 px-5 py-3 rounded-lg bg-white text-black text-[14px] font-semibold hover:bg-white/90 disabled:opacity-50 transition-all flex items-center gap-2">
                    {heroStatus === 'loading' ? <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" /> : <>Join<ArrowRight className="w-4 h-4" /></>}
                  </button>
                </div>
                {heroStatus === 'error' && <p className="text-red-400/80 text-xs pl-1">{errorMsg}</p>}
                <p className="text-[11px] text-white/15 pl-1">Free while in beta &middot; No credit card &middot; Unsubscribe anytime</p>
              </form>
            )}
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="flex items-center gap-8 mt-12 pt-8 border-t border-white/[0.04]">
            {[{ v: '10K+', l: 'Emails analyzed' }, { v: '500+', l: 'On the waitlist' }, { v: '92%', l: 'Time saved weekly' }].map(s => (
              <div key={s.l} className="text-left"><p className="text-xl font-bold text-white">{s.v}</p><p className="text-[12px] text-white/30 mt-0.5">{s.l}</p></div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FEATURE CARDS */}
      <section className="relative z-10 px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">Four panels. Zero busywork.</h2>
            <p className="text-sm text-white/35 max-w-md">Everything a freelancer needs, automated by AI.</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  className="group relative p-5 rounded-2xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.03] hover:border-white/[0.08] transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center group-hover:bg-indigo-500/10 group-hover:border-indigo-500/20 transition-all">
                      <Icon className="w-[18px] h-[18px]" style={{ color: '#818cf8' }} />
                    </div>
                    <span className="text-[11px] font-medium text-white/20 group-hover:text-white/40 transition-colors">{f.metric}</span>
                  </div>
                  <h3 className="text-[15px] font-semibold text-white/90 mb-1.5">{f.title}</h3>
                  <p className="text-[13px] text-white/35 leading-relaxed">{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="relative z-10 px-6 py-20 border-t border-white/[0.04]">
        <div className="max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">How it works</h2>
            <p className="text-sm text-white/35">From inbox chaos to organized workflow in minutes.</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div key={step.num} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }}
                  className="relative p-6 rounded-2xl bg-white/[0.01] border border-white/[0.04] hover:bg-white/[0.02] transition-colors"
                >
                  <span className="absolute top-5 right-5 text-5xl font-black text-white/[0.03] select-none">{step.num}</span>
                  <div className="relative z-10">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ background: 'rgba(99,102,241,0.07)' }}>
                      <Icon className="w-[18px] h-[18px]" style={{ color: '#818cf8' }} />
                    </div>
                    <h3 className="text-[17px] font-semibold text-white/90 mb-1.5">{step.title}</h3>
                    <p className="text-[13px] text-white/35 leading-relaxed">{step.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative z-10 px-6 py-24 border-t border-white/[0.04]">
        <div className="max-w-2xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="relative p-10 sm:p-14 rounded-3xl overflow-hidden" style={{ background: 'linear-gradient(to bottom right, rgba(99,102,241,0.04), rgba(56,189,248,0.02))', border: '1px solid rgba(255,255,255,0.05)' }}
          >
            <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(circle at 50% 0%, rgba(99,102,241,0.08), transparent 60%)' }} />
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3">Stop losing hours to admin work</h2>
              <p className="text-white/40 text-base mb-8 max-w-md mx-auto">Join freelancers who are already automating their workflow. Early access is free.</p>
              {ctaStatus === 'success' ? (
                <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-3">
                  <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.1)' }}>
                    <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                  </div>
                  <p className="text-lg font-semibold text-emerald-300">You are on the list!</p>
                  <p className="text-sm text-white/35">We will notify you when early access opens.</p>
                </motion.div>
              ) : (
                <form onSubmit={e => { e.preventDefault(); submitCta(); }} className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto">
                  <input type="email" required value={ctaEmail} onChange={e => setCtaEmail(e.target.value)} placeholder="you@company.com"
                    className="flex-1 px-4 py-3.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white placeholder-white/20 text-[15px] focus:outline-none focus:border-indigo-500/40 transition-all" />
                  <button type="submit" disabled={ctaStatus === 'loading'}
                    className="shrink-0 px-7 py-3.5 rounded-xl bg-white text-black text-[14px] font-semibold hover:bg-white/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    {ctaStatus === 'loading' ? <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" /> : <>Get Early Access<ArrowRight className="w-4 h-4" /></>}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 px-6 py-8 border-t border-white/[0.04]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-white/20 text-[13px]">
            <Bot className="w-3.5 h-3.5" style={{ color: '#818cf8' }} /> Freelancer AI Ops &middot; &copy; 2025
          </div>
          <div className="flex items-center gap-5 text-[13px] text-white/20">
            <span className="hover:text-white/50 cursor-pointer transition-colors">Privacy</span>
            <span className="hover:text-white/50 cursor-pointer transition-colors">Terms</span>
            <span className="hover:text-white/50 cursor-pointer transition-colors">hello@freelanceraiops.io</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
