import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plug,
  Mail,
  MessageSquare,
  BookOpen,
  CheckCircle2,
  Zap,
  ExternalLink,
  RefreshCw,
  Shield
} from 'lucide-react';

interface Integration {
  id: number;
  service_type: string;
  is_connected: boolean;
  connected_at: string;
}

const integrationConfigs: Record<string, { name: string; icon: typeof Mail; description: string; color: string; gradient: string }> = {
  gmail: { name: 'Gmail', icon: Mail, description: 'Sync your inbox for AI-powered email analysis and auto-drafting responses', color: 'text-red-400', gradient: 'from-red-500/20 to-amber-500/20' },
  slack: { name: 'Slack', icon: MessageSquare, description: 'Connect team channels for automated notifications and task updates', color: 'text-purple-400', gradient: 'from-purple-500/20 to-pink-500/20' },
  notion: { name: 'Notion', icon: BookOpen, description: 'Sync tasks, notes, and documentation with your Notion workspace', color: 'text-slate-300', gradient: 'from-slate-500/20 to-zinc-500/20' },
};

export default function Integrations() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState<string | null>(null);

  const fetchIntegrations = async () => {
    try {
      const res = await fetch('/api/integrations');
      const data = await res.json();
      setIntegrations(data);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchIntegrations(); }, []);

  const handleConnect = async (serviceType: string) => {
    setConnecting(serviceType);
    // Simulate OAuth flow delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    try {
      await fetch('/api/integrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service_type: serviceType }),
      });
      fetchIntegrations();
    } catch (err) {
      console.error('Error connecting:', err);
    } finally {
      setConnecting(null);
    }
  };

  const handleDisconnect = async (id: number, serviceType: string) => {
    setConnecting(serviceType);
    try {
      await fetch('/api/integrations', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, is_connected: false }),
      });
      fetchIntegrations();
    } catch (err) {
      console.error('Error disconnecting:', err);
    } finally {
      setConnecting(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 border border-violet-500/30 flex items-center justify-center mx-auto mb-4"
        >
          <Plug className="w-8 h-8 text-violet-400" />
        </motion.div>
        <h2 className="text-2xl font-bold text-white mb-2">Connect Your Tools</h2>
        <p className="text-slate-400 max-w-lg mx-auto">
          Integrate Gmail, Slack, and Notion to unlock the full power of AI-driven workflow automation.
          Your data is encrypted and secure.
        </p>
n      </div>

      {/* Security notice */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex items-center gap-3 px-5 py-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20"
      >
        <Shield className="w-5 h-5 text-emerald-400 shrink-0" />
        <p className="text-sm text-emerald-300">
          All connections use OAuth 2.0 — we never store your passwords. Data is encrypted in transit and at rest.
        </p>
      </motion.div>

      {/* Integration Cards */}
      <div className="space-y-4">
        {Object.entries(integrationConfigs).map(([key, config], i) => {
          const Icon = config.icon;
          const integration = integrations.find(int => int.service_type === key);
          const isConnected = integration?.is_connected || false;

          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.1 }}
              className={`relative rounded-2xl border p-6 transition-all ${
                isConnected
                  ? 'bg-slate-900 border-emerald-500/30'
                  : 'bg-slate-900 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                {/* Icon */}
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${config.gradient} flex items-center justify-center shrink-0`}>
                  <Icon className={`w-7 h-7 ${config.color}`} />
                </div>

                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-lg font-semibold text-white">{config.name}</h3>
                    {isConnected && (
                      <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-medium">
                        <CheckCircle2 className="w-3 h-3" />
                        Connected
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-400">{config.description}</p>
                  {isConnected && integration?.connected_at && (
                    <p className="text-xs text-slate-500 mt-1">
                      Connected {new Date(integration.connected_at).toLocaleString()}
                    </p>
                  )}
                </div>

                {/* Action button */}
                {isConnected ? (
                  <button
                    onClick={() => handleDisconnect(integration!.id, key)}
                    disabled={connecting === key}
                    className="shrink-0 px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-medium hover:bg-slate-700 hover:text-red-400 transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {connecting === key ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <X className="w-4 h-4" /> Disconnect
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={() => handleConnect(key)}
                    disabled={connecting === key}
                    className="shrink-0 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-medium hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-50"
                  >
                    {connecting === key ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      <>
                        <Plug className="w-4 h-4" />
                        Connect
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Connected features */}
              {isConnected && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="mt-5 pt-5 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3"
                >
                  {key === 'gmail' && (
                    <>
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <Zap className="w-4 h-4 text-violet-400" /> Auto-analyze incoming emails
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <Zap className="w-4 h-4 text-violet-400" /> Extract requirements with AI
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <Zap className="w-4 h-4 text-violet-400" /> Draft proposal suggestions
                      </div>
                    </>
                  )}
                  {key === 'slack' && (
                    <>
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <Zap className="w-4 h-4 text-purple-400" /> Task status notifications
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <Zap className="w-4 h-4 text-purple-400" /> Client activity alerts
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <Zap className="w-4 h-4 text-purple-400" /> Proposal updates in channels
                      </div>
                    </>
                  )}
                  {key === 'notion' && (
                    <>
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <Zap className="w-4 h-4 text-slate-300" /> Sync tasks to databases
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <Zap className="w-4 h-4 text-slate-300" /> Export proposals as docs
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <Zap className="w-4 h-4 text-slate-300" /> Auto-create meeting notes
                      </div>
                    </>
                  )}
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Info section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center py-6 text-slate-500 text-sm"
      >
        <p>Need help setting up integrations? Contact our support team.</p>
      </motion.div>
    </div>
  );
}

function X({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}