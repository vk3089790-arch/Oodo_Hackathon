'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { AuditLog } from '@/lib/mockDb';
import { getAuditLogsAction, logAuditAction } from '@/lib/actions';
import { ShieldCheck, Search, FileSignature, CheckCircle2, ShieldAlert, Award, Calendar, Terminal, X } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export default function AuditPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState('ALL');
  
  // Compliance sign-off state
  const [isSigning, setIsSigning] = useState(false);
  const [signName, setSignName] = useState('');
  const [signDepartment, setSignDepartment] = useState('');
  const [signNotes, setSignNotes] = useState('');
  const [signedCertificate, setSignedCertificate] = useState<{
    signer: string;
    date: string;
    hash: string;
  } | null>(null);

  const reloadLogs = async () => {
    const list = await getAuditLogsAction();
    setLogs(list);
  };

  useEffect(() => {
    reloadLogs();
    if (user) {
      setSignName(user.name);
      setSignDepartment(user.department);
    }
  }, [user]);

  const handleSignOff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signName || !signNotes) return;
    
    // Generate a mock cryptographic hash representation
    const randomHash = 'SHA256-' + Math.random().toString(36).substring(2, 10).toUpperCase();

    // Log the compliance sign-off inside the audit ledger
    await logAuditAction(user?.id || null, 'COMPLIANCE_SIGN_OFF', `Quarterly Audit Sign-off by ${signName} (${signDepartment}). Notes: "${signNotes}". Cert Hash: ${randomHash}`, 'INFO');
    
    setSignedCertificate({
      signer: signName,
      date: new Date().toISOString(),
      hash: randomHash
    });

    await reloadLogs();
    setIsSigning(false);
    setSignNotes('');
  };

  // Filters
  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.ipAddress && log.ipAddress.includes(searchQuery)) ||
      (log.userName && log.userName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesSeverity = selectedSeverity === 'ALL' || log.severity === selectedSeverity;
    return matchesSearch && matchesSeverity;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Compliance & <span className="gradient-text font-black">Audit Ledgers</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Tamper-evident logs of asset alterations, approvals, and system state modifications.
          </p>
        </div>
        <button
          onClick={() => setIsSigning(true)}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-xl bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md shadow-primary/20"
        >
          <FileSignature className="w-4 h-4" />
          <span>Sign Compliance Certificate</span>
        </button>
      </div>

      {/* Grid containing Logs and Active Signatures */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Logs Ledger */}
        <div className="lg:col-span-2 space-y-4">
          {/* Controls */}
          <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:max-w-xs">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search ledger action or details..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border bg-secondary/35 border-border/80 text-xs focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
              />
            </div>
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 rounded-lg border bg-secondary/35 border-border/80 text-xs focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground cursor-pointer"
            >
              <option value="ALL">All Severities</option>
              <option value="INFO">INFO</option>
              <option value="WARNING">WARNING</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
          </div>

          {/* Table */}
          <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-secondary/40 border-b border-border/60 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    <th className="px-5 py-4">Security Action</th>
                    <th className="px-4 py-4">Details</th>
                    <th className="px-4 py-4">Trigger User / IP</th>
                    <th className="px-4 py-4">Timestamp</th>
                    <th className="px-5 py-4 text-center">Severity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/30 font-mono">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-12 text-center text-muted-foreground text-xs font-medium">
                        No audit records indexed.
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map(log => (
                      <tr key={log.id} className="hover:bg-secondary/25 transition-colors">
                        <td className="px-5 py-3.5 font-bold text-foreground">
                          {log.action}
                        </td>
                        <td className="px-4 py-3.5 text-muted-foreground max-w-[240px] truncate leading-normal" title={log.details}>
                          {log.details}
                        </td>
                        <td className="px-4 py-3.5 text-muted-foreground space-y-0.5">
                          <span className="block text-foreground font-semibold">{log.userName}</span>
                          <span className="block text-[10px] opacity-75">{log.ipAddress || 'System Internal'}</span>
                        </td>
                        <td className="px-4 py-3.5 text-muted-foreground">
                          {formatDateTime(log.timestamp)}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full tracking-wider ${
                            log.severity === 'CRITICAL' ? 'bg-red-500/15 text-red-400 border border-red-500/25 animate-pulse' :
                            log.severity === 'WARNING' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25' :
                            'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                          }`}>
                            {log.severity}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Cryptographic Sign-Off status panel */}
        <div className="space-y-6">
          {/* Certificate panel */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 text-left relative overflow-hidden shadow-lg">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
            <h3 className="font-bold text-base flex items-center gap-2 mb-4 border-b border-border/40 pb-3">
              <Award className="w-5 h-5 text-emerald-400" />
              Active Compliance Seals
            </h3>

            {signedCertificate ? (
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="space-y-4 text-xs"
              >
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Digital Seal Registered</span>
                    <span className="opacity-80">This workspace has been audited and approved as structurally compliant.</span>
                  </div>
                </div>

                <div className="space-y-3 p-3.5 rounded-xl bg-secondary/35 border border-border/70 font-mono">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-muted-foreground font-bold">AUDITOR:</span>
                    <span className="text-foreground font-semibold">{signedCertificate.signer}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-muted-foreground font-bold">DATE:</span>
                    <span className="text-foreground font-semibold">{new Date(signedCertificate.date).toLocaleString()}</span>
                  </div>
                  <div className="border-t border-border/60 pt-2 text-[10px] space-y-1">
                    <span className="text-muted-foreground font-bold block uppercase">Digital Hash:</span>
                    <span className="text-foreground select-all break-all leading-normal block">{signedCertificate.hash}</span>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="text-center py-10 text-muted-foreground space-y-3 text-xs">
                <ShieldAlert className="w-12 h-12 text-muted-foreground/30 mx-auto stroke-[1.5]" />
                <p className="px-4">No active compliance seal signed for the current cycle. Select the button above to sign off inventory balances.</p>
              </div>
            )}
          </div>

          {/* Protocol specifications */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 text-left text-xs space-y-3 shadow-lg">
            <h4 className="font-bold text-foreground flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-primary" />
              Ledger Security Protocol
            </h4>
            <p className="text-muted-foreground leading-relaxed">
              Every asset transaction, registration, and scheduling modification generates a cryptographic audit trail linked to the authenticated user ID. Logs are immutable and compiled in compliance with ISO/IEC 27001 resource management protocols.
            </p>
          </div>
        </div>
      </div>

      {/* Compliance Sign-Off Modal */}
      <AnimatePresence>
        {isSigning && (
          <div className="fixed inset-0 flex items-center justify-center z-50 px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.65 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSigning(false)}
              className="fixed inset-0 bg-black"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel w-full max-w-md p-6 rounded-2xl border border-white/5 shadow-2xl relative z-10 text-left overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
                <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                  <FileSignature className="w-5 h-5 text-primary" />
                  <span>Verify Compliance Balance</span>
                </h3>
                <button
                  onClick={() => setIsSigning(false)}
                  className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSignOff} className="space-y-4 text-xs">
                {/* Signer Name */}
                <div>
                  <label className="block font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Auditor / Authorizer Name</label>
                  <input
                    type="text"
                    required
                    value={signName}
                    onChange={(e) => setSignName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none"
                  />
                </div>

                {/* Signer Dept */}
                <div>
                  <label className="block font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Department Scope</label>
                  <input
                    type="text"
                    required
                    value={signDepartment}
                    onChange={(e) => setSignDepartment(e.target.value)}
                    className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none"
                  />
                </div>

                {/* Signer Notes */}
                <div>
                  <label className="block font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Verification Notes</label>
                  <textarea
                    required
                    placeholder="e.g. All hardware logs verified, values balanced, quarterly server capacities checked and aligned."
                    rows={3}
                    value={signNotes}
                    onChange={(e) => setSignNotes(e.target.value)}
                    className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <div className="pt-4 border-t border-border mt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsSigning(false)}
                    className="flex-1 py-3 px-4 rounded-xl border border-border bg-transparent text-foreground hover:bg-secondary cursor-pointer font-semibold text-sm text-center"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 px-4 rounded-xl bg-primary text-primary-foreground hover:opacity-90 cursor-pointer font-semibold text-sm text-center shadow-md shadow-primary/20"
                  >
                    Commit Seal
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
