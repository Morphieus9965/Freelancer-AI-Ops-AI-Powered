import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Bot,
  Sparkles,
  ChevronRight,
  Clock,
  AlertCircle,
  CheckCircle2,
  Target,
  DollarSign,
  Calendar,
  ListTodo,
  Send,
  X,
  FileText
} from 'lucide-react';

interface Email {
  id: number;
  client_id: number;
  subject: string;
  body: string;
  from_email: string;
  received_at: string;
  status: string;
  ai_analysis: any;
  clients?: { id: number; name: string; company: string };
}

interface AnalysisResult {
  requirements: { type: string; item: string; confidence: number }[];
  urgency: string;
  estimatedBudget: string | null;
  timeline: string;
  suggestedTasks: { title: string; description: string; priority: string }[];
  proposalDraft: string;
  confidence: number;
  analyzedAt: string;
}

export default function Inbox() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchEmails = async () => {
    try {
      const res = await fetch('/api/emails');
      const data = await res.json();
      setEmails(data);
    } catch (err) {
      console.error('Error fetching emails:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEmails(); }, []);

  const handleAnalyze = async (emailId: number) => {
    setAnalyzing(true);
    try {
      const res = await fetch('/api/ai-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailId }),
      });
      const data = await res.json();
      setAnalysis(data.analysis);
      setSelectedEmail(data.email);
      fetchEmails(); // Refresh to show analyzed status
    } catch (err) {
      console.error('Analysis error:', err);
    } finally {
      setAnalyzing(false);
    }
  };

  const selectEmail = (email: Email) => {
    setSelectedEmail(email);
    setAnalysis(email.ai_analysis || null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-8rem)]">
      {/* Email List */}
      <div className="lg:w-96 shrink-0 flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <Mail className="w-5 h-5 text-violet-400" />
            Inbox
            <span className="text-sm font-normal text-slate-400">({emails.length})</span>
          </h3>
          {emails.some(e => e.status === 'unread') && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300">
              {emails.filter(e => e.status === 'unread').length} new
            </span>
          )}
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-slate-800">
          {emails.map((email) => (
            <button
              key={email.id}
              onClick={() => selectEmail(email)}
              className={`w-full text-left px-4 py-3.5 hover:bg-slate-800/50 transition-colors ${
                selectedEmail?.id === email.id ? 'bg-violet-500/10 border-l-2 border-violet-500' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <p className={`text-sm font-medium truncate ${email.status === 'unread' ? 'text-white' : 'text-slate-300'}`}>
                  {email.subject}
                </p>
                {email.status === 'unread' && <span className="w-2 h-2 rounded-full bg-violet-400 shrink-0 mt-1.5" />}
              </div>
              <p className="text-xs text-slate-500 truncate">{email.clients?.name || email.from_email}</p>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-[11px] text-slate-600">
                  {new Date(email.received_at).toLocaleDateString()}
                </span>
                {email.status === 'analyzed' && (
                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 flex items-center gap-1">
                    <Bot className="w-3 h-3" /> Analyzed
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Email Content & Analysis Panel */}
      <div className="flex-1 flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        {selectedEmail ? (
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
            {/* Email Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800">
                <h3 className="text-lg font-semibold text-white mb-1">{selectedEmail.subject}</h3>
                <p className="text-sm text-slate-400">
                  From: {selectedEmail.clients?.name || selectedEmail.from_email} •{' '}
                  {new Date(selectedEmail.received_at).toLocaleString()}
                </p>
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                <div className="prose prose-invert prose-sm max-w-none text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {selectedEmail.body}
                </div>
              </div>
              {!analysis && selectedEmail.status !== 'analyzed' && (
                <div className="px-5 py-4 border-t border-slate-800">
                  <button
                    onClick={() => handleAnalyze(selectedEmail.id)}
                    disabled={analyzing}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    {analyzing ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        AI is analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        Analyze with AI
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* AI Analysis Sidebar */}
            <AnimatePresence>
              {(analysis || selectedEmail.ai_analysis) && (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: '100%', opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  className="lg:w-[420px] xl:w-[480px] border-l border-slate-800 bg-slate-950/50 overflow-y-auto"
                >
                  {(analysis || selectedEmail.ai_analysis) && (
                    <div className="p-5 space-y-5">
                      {/* Header */}
                      <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                        <Bot className="w-5 h-5 text-violet-400" />
                        <h4 className="font-semibold text-white">AI Analysis</h4>
                        <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">
                          {(analysis || selectedEmail.ai_analysis).confidence >= 0.9 ? 'High Confidence' : 'Good Confidence'}
                        </span>
                      </div>

                      {/* Requirements */}
                      <div>
                        <h5 className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                          <Target className="w-4 h-4 text-violet-400" />
                          Extracted Requirements
                        </h5>
                        <div className="space-y-2">
                          {(analysis || selectedEmail.ai_analysis).requirements.map((req: any, i: number) => (
                            <div key={i} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-800/50">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                              <span className="text-sm text-slate-300">{req.item}</span>
                              <span className="ml-auto text-[11px] text-slate-500">
                                {Math.round(req.confidence * 100)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Urgency & Budget */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-slate-800/50">
                          <div className="flex items-center gap-2 mb-1">
                            <AlertCircle className={`w-4 h-4 ${
                              (analysis || selectedEmail.ai_analysis).urgency === 'high' ? 'text-red-400' :
                              (analysis || selectedEmail.ai_analysis).urgency === 'medium' ? 'text-amber-400' :
                              'text-slate-400'
                            }`} />
                            <span className="text-xs text-slate-400">Urgency</span>
                          </div>
                          <p className={`text-sm font-semibold capitalize ${
                            (analysis || selectedEmail.ai_analysis).urgency === 'high' ? 'text-red-400' :
                            (analysis || selectedEmail.ai_analysis).urgency === 'medium' ? 'text-amber-400' :
                            'text-slate-300'
                          }`}>
                            {(analysis || selectedEmail.ai_analysis).urgency}
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-800/50">
                          <div className="flex items-center gap-2 mb-1">
                            <DollarSign className="w-4 h-4 text-emerald-400" />
                            <span className="text-xs text-slate-400">Est. Budget</span>
                          </div>
                          <p className="text-sm font-semibold text-emerald-400">
                            {(analysis || selectedEmail.ai_analysis).estimatedBudget || 'TBD'}
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-800/50">
                          <div className="flex items-center gap-2 mb-1">
                            <Clock className="w-4 h-4 text-blue-400" />
                            <span className="text-xs text-slate-400">Timeline</span>
                          </div>
                          <p className="text-sm font-semibold text-blue-400">
                            {(analysis || selectedEmail.ai_analysis).timeline}
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-800/50">
                          <div className="flex items-center gap-2 mb-1">
                            <Sparkles className="w-4 h-4 text-amber-400" />
                            <span className="text-xs text-slate-400">Confidence</span>
                          </div>
                          <p className="text-sm font-semibold text-amber-400">
                            {Math.round(((analysis || selectedEmail.ai_analysis).confidence) * 100)}%
                          </p>
                        </div>
                      </div>

                      {/* Suggested Tasks */}
                      <div>
                        <h5 className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                          <ListTodo className="w-4 h-4 text-amber-400" />
                          Suggested Tasks
                        </h5>
                        <div className="space-y-2">
                          {(analysis || selectedEmail.ai_analysis).suggestedTasks.map((task: any, i: number) => (
                            <div key={i} className="flex items-start gap-3 px-3 py-2 rounded-lg bg-slate-800/50">
                              <ChevronRight className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                              <div>
                                <p className="text-sm text-slate-300">{task.title}</p>
                                <p className="text-xs text-slate-500">{task.description}</p>
                              </div>
                              <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0 ${
                                task.priority === 'high' ? 'bg-red-500/10 text-red-400' : 'bg-slate-700 text-slate-400'
                              }`}>
                                {task.priority}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Draft Proposal Preview */}
                      <div>
                        <h5 className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                          <FileText className="w-4 h-4 text-fuchsia-400" />
                          Draft Proposal
                        </h5>
                        <div className="p-4 rounded-lg bg-slate-800/70 border border-slate-700">
                          <pre className="text-xs text-slate-300 whitespace-pre-wrap font-mono leading-relaxed">
                            {(analysis || selectedEmail.ai_analysis).proposalDraft}
                          </pre>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-500">
            <div className="text-center">
              <Mail className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <p>Select an email to view</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}