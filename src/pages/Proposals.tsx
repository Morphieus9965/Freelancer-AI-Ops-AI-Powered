import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Plus,
  Send,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  X,
  Sparkles,
  DollarSign,
  User
} from 'lucide-react';

interface Proposal {
  id: number;
  client_id: number;
  email_id: number;
  title: string;
  content: string;
  status: string;
  amount: number;
  created_at: string;
  clients?: { name: string; company: string };
}

interface Client {
  id: number;
  name: string;
}

interface Email {
  id: number;
  subject: string;
  ai_analysis: any;
  clients?: { name: string };
}

export default function Proposals() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [viewProposal, setViewProposal] = useState<Proposal | null>(null);
  const [form, setForm] = useState({ client_id: '', email_id: '', title: '', content: '', amount: '' });

  const fetchData = async () => {
    try {
      const [propRes, clientRes, emailRes] = await Promise.all([
        fetch('/api/proposals'),
        fetch('/api/clients'),
        fetch('/api/emails'),
      ]);
      setProposals(await propRes.json());
      setClients(await clientRes.json());
      setEmails(await emailRes.json());
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/proposals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          client_id: parseInt(form.client_id),
          email_id: form.email_id ? parseInt(form.email_id) : null,
          amount: parseFloat(form.amount) || null,
        }),
      });
      setShowForm(false);
      setForm({ client_id: '', email_id: '', title: '', content: '', amount: '' });
      fetchData();
    } catch (err) {
      console.error('Error:', err);
    }
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      await fetch('/api/proposals', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      fetchData();
    } catch (err) {
      console.error('Error:', err);
    }
  };

  const selectEmailForProposal = (emailId: string) => {
    const email = emails.find(e => e.id === parseInt(emailId));
    if (email?.ai_analysis?.proposalDraft) {
      setForm(prev => ({
        ...prev,
        title: `Proposal for ${email.clients?.name || 'Project'}`,
        content: email.ai_analysis.proposalDraft,
      }));
    }
  };

  const statusConfig: Record<string, { icon: typeof CheckCircle2; color: string; bg: string }> = {
    draft: { icon: FileText, color: 'text-slate-400', bg: 'bg-slate-500/10' },
    sent: { icon: Send, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    accepted: { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    rejected: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10' },
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-amber-400" />
            Proposals
          </h2>
          <p className="text-sm text-slate-400 mt-1">Create and manage client proposals</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          New Proposal
        </button>
      </div>

      {/* New Proposal Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowForm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  Create Proposal
                </h3>
                <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Client *</label>
                    <select
                      required
                      value={form.client_id}
                      onChange={(e) => { setForm({ ...form, client_id: e.target.value }); selectEmailForProposal(e.target.value); }}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-violet-500 transition-colors"
                    >
                      <option value="">Select client...</option>
                      {clients.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Amount ($)</label>
                    <input
                      type="number"
                      value={form.amount}
                      onChange={(e) => setForm({ ...form, amount: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors"
                      placeholder="5000"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors"
                    placeholder="Website Redesign Proposal"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Content *</label>
                  <textarea
                    required
                    rows={8}
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors resize-none"
                    placeholder="Write your proposal content..."
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-medium hover:bg-slate-700 transition-colors">
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-medium hover:opacity-90 transition-opacity">
                    Create Proposal
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* View Proposal Modal */}
      <AnimatePresence>
        {viewProposal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setViewProposal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-lg font-semibold text-white">{viewProposal.title}</h3>
                  <p className="text-sm text-slate-400 flex items-center gap-2 mt-1">
                    <User className="w-4 h-4" /> {viewProposal.clients?.name}
                    {viewProposal.amount && (
                      <span className="flex items-center gap-1 text-emerald-400">
                        <DollarSign className="w-4 h-4" />
                        {viewProposal.amount.toLocaleString()}
                      </span>
                    )}
                  </p>
                </div>
                <button onClick={() => setViewProposal(null)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="prose prose-invert prose-sm max-w-none text-slate-300 whitespace-pre-wrap leading-relaxed mb-6 p-4 rounded-xl bg-slate-800/50">
                {viewProposal.content}
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                <div className="flex gap-2">
                  {['sent', 'accepted', 'rejected'].map(status => (
                    <button
                      key={status}
                      onClick={() => { updateStatus(viewProposal.id, status); setViewProposal(null); }}
                      className="px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors capitalize"
                    >
                      Mark as {status}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-slate-500">
                  Created {new Date(viewProposal.created_at).toLocaleDateString()}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Proposals List */}
      {proposals.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <FileText className="w-12 h-12 mx-auto mb-3 text-slate-600" />
          <p>No proposals yet. Create your first proposal!</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {proposals.map((proposal, i) => {
            const config = statusConfig[proposal.status] || statusConfig.draft;
            const StatusIcon = config.icon;
            return (
              <motion.div
                key={proposal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-all cursor-pointer group"
                onClick={() => setViewProposal(proposal)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-semibold text-white truncate">{proposal.title}</h4>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1 ${config.bg} ${config.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {proposal.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 line-clamp-2 mb-3">{proposal.content.slice(0, 150)}...</p>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><User className="w-3 h-3" /> {proposal.clients?.name}</span>
                      {proposal.amount && (
                        <span className="flex items-center gap-1 text-emerald-400"><DollarSign className="w-3 h-3" /> {proposal.amount.toLocaleString()}</span>
                      )}
                      <span>{new Date(proposal.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <Eye className="w-5 h-5 text-slate-600 group-hover:text-violet-400 transition-colors shrink-0" />
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}