import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ListTodo, Send, BarChart3, Clock, CheckSquare, ArrowRight, Zap } from 'lucide-react';

interface Email { id: number; subject: string; from_email: string; received_at: string; status: string; clients?: { name: string }; }
interface Task { id: number; title: string; status: string; priority: string; clients?: { name: string }; }
interface Proposal { id: number; title: string; status: string; amount: number | null; created_at: string; clients?: { name: string }; }

export default function Dashboard() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [e, t, p] = await Promise.all([fetch('/api/emails'), fetch('/api/tasks'), fetch('/api/proposals')]);
        setEmails(await e.json()); setTasks(await t.json()); setProposals(await p.json());
      } finally { setLoading(false); }
    })();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-7 h-7 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#818cf8', borderTopColor: 'transparent' }} />
    </div>
  );

  const unread = emails.filter(e => e.status === 'unread').length;
  const pending = tasks.filter(t => t.status !== 'done').length;
  const active = proposals.filter(p => p.status === 'draft' || p.status === 'sent').length;
  const processed = emails.filter(e => e.status === 'analyzed').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl p-6 sm:p-8"
        style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.06), rgba(56,189,248,0.03))', border: '1px solid rgba(99,102,241,0.08)' }}
      >
        <div className="absolute top-0 right-0 w-72 h-72 rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.07), transparent 55%)' }} />
        <div className="relative z-10">
          <p className="text-[11px] font-medium tracking-widest uppercase mb-1" style={{ color: '#a5b4fc' }}>AI-Powered Dashboard</p>
          <h2 className="text-2xl font-bold text-white mb-1">Welcome back.</h2>
          <p className="text-sm text-white/40 mb-5">
            <span className="font-medium text-indigo-300">{unread} unread</span> email{unread !== 1 ? 's' : ''} &middot;{' '}
            <span className="font-medium text-amber-300/80">{pending} action item{pending !== 1 ? 's' : ''}</span>
          </p>
          <Link to="/inbox" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white text-black text-[13px] font-semibold hover:bg-white/90 transition-colors">
            <Zap className="w-4 h-4" /> Analyze Emails <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { l: 'Unread', v: unread, i: Mail, c: '#818cf8' },
          { l: 'Action Items', v: pending, i: ListTodo, c: '#fbbf24' },
          { l: 'Draft Proposals', v: active, i: Send, c: '#34d399' },
          { l: 'Time Saved', v: `${processed * 12}h`, i: Clock, c: '#38bdf8' }
        ].map((s, idx) => (
          <motion.div key={s.l} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}
            className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.03] transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[12px] text-white/35">{s.l}</span>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${s.c}10` }}>
                <s.i className="w-4 h-4" style={{ color: s.c }} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{s.v}</p>
          </motion.div>
        ))}
      </div>

      {/* Panels Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">

        {/* Email Inbox */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="rounded-xl bg-white/[0.01] border border-white/[0.04] overflow-hidden flex flex-col"
        >
          <div className="flex items-center justify-between px-5 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4" style={{ color: '#818cf8' }} />
              <span className="text-[13px] font-semibold text-white/90">Email Inbox</span>
              <span className="text-[11px] text-white/20">Gmail connected</span>
            </div>
            <Link to="/inbox" className="text-[11px] font-medium hover:opacity-70 transition-opacity" style={{ color: '#818cf8' }}>View all &rarr;</Link>
          </div>
          <div className="flex-1 p-3 space-y-0.5 min-h-[200px]">
            {emails.slice(0, 5).map(e => (
              <div key={e.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/[0.02] transition-colors cursor-pointer">
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: e.status === 'unread' ? '#818cf8' : 'transparent' }} />
                <div className="min-w-0 flex-1">
                  <p className={`text-[13px] truncate ${e.status === 'unread' ? 'font-medium text-white/90' : 'text-white/45'}`}>{e.subject}</p>
                  <p className="text-[11px] text-white/20 mt-0.5">{e.clients?.name || e.from_email}</p>
                </div>
              </div>
            ))}
            {!emails.length && <div className="flex items-center justify-center h-full text-sm text-white/20">No emails yet</div>}
          </div>
        </motion.div>

        {/* Action Items */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}
          className="rounded-xl bg-white/[0.01] border border-white/[0.04] overflow-hidden flex flex-col"
        >
          <div className="flex items-center justify-between px-5 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="flex items-center gap-2.5">
              <ListTodo className="w-4 h-4" style={{ color: '#fbbf24' }} />
              <span className="text-[13px] font-semibold text-white/90">Action Items</span>
              <span className="text-[11px] text-white/20">{pending} pending</span>
            </div>
            <Link to="/tasks" className="text-[11px] font-medium hover:opacity-70 transition-opacity" style={{ color: '#fbbf24' }}>View all &rarr;</Link>
          </div>
          <div className="flex-1 p-3 space-y-0.5 min-h-[200px]">
            {tasks.filter(t => t.status !== 'done').slice(0, 5).map(t => (
              <div key={t.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/[0.02] transition-colors cursor-pointer">
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: t.priority === 'high' ? '#ef4444' : t.priority === 'medium' ? '#fbbf24' : '#6b7280' }} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] text-white/85 truncate">{t.title}</p>
                  <p className="text-[11px] text-white/20 mt-0.5">{t.clients?.name || ''} {t.status.replace('_', ' ')}</p>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-medium shrink- capitalize"
                  style={{ background: `${t.priority === 'high' ? '#ef4444' : t.priority === 'medium' ? '#fbbf24' : '#6b7280'}15`, color: t.priority === 'high' ? '#ef4444' : t.priority === 'medium' ? '#fbbf24' : '#6b7280' }}
                >{t.priority}</span>
              </div>
            ))}
            {pending === 0 && <div className="flex items-center justify-center h-full text-sm text-white/20">All caught up</div>}
          </div>
        </motion.div>

        {/* Draft Replies */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.21 }}
          className="rounded-xl bg-white/[0.01] border border-white/[0.04] overflow-hidden flex flex-col"
        >
          <div className="flex items-center justify-between px-5 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="flex items-center gap-2.5">
              <Send className="w-4 h-4" style={{ color: '#34d399' }} />
              <span className="text-[13px] font-semibold text-white/90">Draft Replies</span>
              <span className="text-[11px] text-white/20">{proposals.length} ready</span>
            </div>
            <Link to="/proposals" className="text-[11px] font-medium hover:opacity-70 transition-opacity" style={{ color: '#34d399' }}>View all &rarr;</Link>
          </div>
          <div className="flex-1 p-3 space-y-0.5 min-h-[200px]">
            {proposals.slice(0, 5).map(p => (
              <div key={p.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/[0.02] transition-colors cursor-pointer">
                <Send className={`w-3.5 h-3.5 shrink-0 ${p.status === 'sent' ? 'text-emerald-400' : p.status === 'accepted' ? 'text-green-300' : 'text-white/10'}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] text-white/85 truncate">{p.title}</p>
                  <p className="text-[11px] text-white/20 mt-0.5">{p.clients?.name || ''}{p.amount ? ` $${p.amount.toLocaleString()}` : ''}</p>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded shrink- capitalize"
                  style={{
                    color: p.status === 'draft' ? 'rgba(255,255,255,0.25)' : p.status === 'sent' ? '#38bdf8' : p.status === 'accepted' ? '#34d399' : '#ef4444',
                    background: p.status === 'draft' ? 'rgba(255,255,255,0.03)' : `${p.status === 'sent' ? '#38bdf8' : p.status === 'accepted' ? '#34d399' : '#ef4444'}15`
                  }}
                >{p.status}</span>
              </div>
            ))}
            {!proposals.length && <div className="flex items-center justify-center h-full text-sm text-white/20">No proposals yet</div>}
          </div>
        </motion.div>

        {/* Analytics */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}
          className="rounded-xl bg-white/[0.01] border border-white/[0.04] overflow-hidden flex flex-col"
        >
          <div className="flex items-center justify-between px-5 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="flex items-center gap-2.5">
              <BarChart3 className="w-4 h-4" style={{ color: '#38bdf8' }} />
              <span className="text-[13px] font-semibold text-white/90">Analytics</span>
              <span className="text-[11px] text-white/20">Real-time</span>
            </div>
            <Link to="/integrations" className="text-[11px] font-medium hover:opacity-70 transition-opacity" style={{ color: '#38bdf8' }}>Details &rarr;</Link>
          </div>
          <div className="flex-1 p-3 min-h-[200px]">
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Time Saved', value: `${processed * 12}h`, sub: 'This month', c: '#818cf8', icon: Clock },
                { label: 'Emails Processed', value: String(processed), sub: 'By AI', c: '#a5b4fc', icon: Mail },
                { label: 'Proposals Sent', value: String(proposals.filter(p => p.status === 'sent').length), sub: 'Auto-drafted', c: '#34d399', icon: Send },
                { label: 'Tasks Done', value: String(tasks.filter(t => t.status === 'done').length), sub: 'Completed', c: '#fbbf24', icon: CheckSquare },
              ].map(s => (
                <div key={s.label} className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.03]">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <s.icon className="w-3.5 h-3.5" style={{ color: s.c }} />
                    <span className="text-[11px] text-white/30">{s.label}</span>
                  </div>
                  <p className="text-xl font-bold text-white">{s.value}</p>
                  <p className="text-[10px] text-white/15">{s.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
