import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Mail, Users, FileText, CheckSquare, Plug,
  Menu, X, Bot, ArrowLeft
} from 'lucide-react';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/inbox', label: 'Inbox', icon: Mail },
  { path: '/clients', label: 'Clients', icon: Users },
  { path: '/proposals', label: 'Proposals', icon: FileText },
  { path: '/tasks', label: 'Tasks', icon: CheckSquare },
  { path: '/integrations', label: 'Integrations', icon: Plug },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const loc = useLocation();

  return (
    <div className="flex h-screen bg-[#09090b] text-white overflow-hidden">
      {/* Mobile overlay */}
      <AnimatePresence>{open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden" onClick={() => setOpen(false)} />
      )}</AnimatePresence>

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-60 flex flex-col border-r transition-transform duration-200 ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        style={{ background: '#0c0c0e', borderColor: 'rgba(255,255,255,0.04)' }}
      >
        {/* Logo area */}
        <div className="flex items-center gap-2.5 px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
              <Bot className="w-[16px] h-[16px]" style={{ color: '#818cf8' }} />
            </div>
            <span className="text-[14px] font-semibold text-white/80">Freelancer<span style={{ color: '#818cf8' }}> AI</span></span>
          </Link>
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          {navItems.map(item => {
            const active = loc.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link key={item.path} to={item.path} onClick={() => setOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-150 ${
                  active ? 'bg-indigo-500/10 text-indigo-300' : 'text-white/40 hover:text-white/70 hover:bg-white/[0.03]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
                {item.path === '/inbox' && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400/80" />}
              </Link>
            );
          })}
        </nav>

        {/* Bottom user */}
        <div className="p-3" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white/[0.02]">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold" style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)' }}>FA</div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-medium text-white/70 truncate">Freelancer AI</p>
              <p className="text-[10px]" style={{ color: '#818cf8' }}>Early Access</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center gap-3 px-5 py-3 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: 'rgba(9,9,11,0.8)', backdropFilter: 'blur(12px)' }}>
          <button onClick={() => setOpen(!open)} className="lg:hidden p-1.5 rounded-md hover:bg-white/[0.05] text-white/50">{open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}</button>
          <Link to="/" className="hidden sm:flex items-center gap-1 text-[12px] text-white/25 hover:text-white/50 transition-colors"><ArrowLeft className="w-3.5 h-3.5" /> Home</Link>
          <h2 className="text-[14px] font-semibold text-white/70">{navItems.find(n => n.path === loc.pathname)?.label || ''}</h2>
          <div className="flex-1" />
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/[0.06] border border-emerald-500/10 text-emerald-400/80 text-[11px] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> AI Active
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-5 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
