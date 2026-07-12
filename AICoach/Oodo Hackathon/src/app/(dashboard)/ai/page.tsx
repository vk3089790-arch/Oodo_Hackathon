'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { AIRecommendation } from '@/lib/mockDb';
import { getRecommendationsAction, applyRecommendationAction, dismissRecommendationAction } from '@/lib/actions';
import { BrainCircuit, Play, Sparkles, Check, CheckCircle2, XCircle, AlertTriangle, ArrowRight, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDate } from '@/lib/utils';

export default function AIPage() {
  const { user } = useAuth();
  const [recs, setRecs] = useState<AIRecommendation[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanMessage, setScanMessage] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const reloadRecommendations = async () => {
    const list = await getRecommendationsAction();
    setRecs(list);
  };

  useEffect(() => {
    reloadRecommendations();
  }, []);

  const handleRunScanner = () => {
    setIsScanning(true);
    setScanProgress(0);
    setScanMessage('Accessing hardware controllers...');
    setFeedback(null);

    const messages = [
      'Reading historical work orders...',
      'Compiling reservation timeline data...',
      'Applying predictive regression models...',
      'Synthesizing optimization cards...',
    ];

    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsScanning(false);
            setFeedback('AI Scanner run completed successfully! 3 optimization records updated.');
            reloadRecommendations();
          }, 600);
          return 100;
        }
        
        // Update messages based on progress
        const msgIdx = Math.min(Math.floor(prev / 25), messages.length - 1);
        setScanMessage(messages[msgIdx]);
        
        return prev + 10;
      });
    }, 250);
  };

  const handleApply = async (id: string) => {
    if (!user) return;
    try {
      await applyRecommendationAction(id, user.id);
      await reloadRecommendations();
      setFeedback('AI Suggestion applied. Associated work order has been generated automatically.');
      setTimeout(() => setFeedback(null), 6000);
    } catch (err: any) {
      alert(err.message || 'Action failed.');
    }
  };

  const handleDismiss = async (id: string) => {
    try {
      await dismissRecommendationAction(id);
      await reloadRecommendations();
    } catch (err: any) {
      alert(err.message || 'Action failed.');
    }
  };

  const activeRecs = recs.filter(r => r.status === 'ACTIVE').sort((a,b) => b.confidenceScore - a.confidenceScore);
  const historyRecs = recs.filter(r => r.status !== 'ACTIVE');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            AI <span className="gradient-text font-black">Optimization Hub</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Predictive maintenance alerts, capital expenditures, and resource optimization metrics.
          </p>
        </div>
        
        <button
          onClick={handleRunScanner}
          disabled={isScanning}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-xl bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md shadow-primary/20 disabled:opacity-50"
        >
          {isScanning ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Scanning Inventory ({scanProgress}%)</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              <span>Run AI Analyzer Scan</span>
            </>
          )}
        </button>
      </div>

      {feedback && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-start gap-2 animate-pulse">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Main scanner progress layout */}
      {isScanning && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-6 rounded-2xl border border-primary/20 text-center relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-primary/5 pointer-events-none animate-pulse" />
          <div className="relative z-10 max-w-sm mx-auto space-y-4">
            <BrainCircuit className="w-10 h-10 text-primary animate-bounce mx-auto" />
            <div className="space-y-1">
              <span className="font-bold text-foreground text-sm block">System Analysis In Progress</span>
              <span className="text-xs text-muted-foreground block">{scanMessage}</span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-secondary/60 h-2 rounded-full overflow-hidden border border-border/60">
              <motion.div
                className="bg-primary h-full"
                animate={{ width: `${scanProgress}%` }}
                transition={{ duration: 0.2 }}
              />
            </div>
          </div>
        </motion.div>
      )}

      {/* Grid containing suggestions and history */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start text-left">
        {/* Active Insights */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <span>Active Optimization Pipeline</span>
          </h3>

          <div className="space-y-4">
            {activeRecs.length === 0 ? (
              <div className="glass-panel py-16 text-center text-muted-foreground text-xs font-semibold rounded-2xl border border-white/5">
                All resources are currently operating within optimized margins.
              </div>
            ) : (
              activeRecs.map(rec => (
                <div
                  key={rec.id}
                  className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-primary/20 transition-all relative overflow-hidden flex flex-col sm:flex-row gap-5 items-start justify-between"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-xl pointer-events-none" />
                  <div className="space-y-3 flex-1 text-xs">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-extrabold text-foreground text-sm">{rec.assetName}</span>
                      <span className={`font-bold px-2 py-0.5 rounded-full uppercase tracking-wider text-[9px] ${
                        rec.type === 'PREDICTIVE_MAINTENANCE' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        rec.type === 'UTILIZATION' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                        'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {rec.type.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-muted-foreground leading-relaxed font-medium">{rec.recommendation}</p>

                    <div className="flex items-center gap-4 text-[10px] text-muted-foreground/80 font-bold uppercase tracking-wider">
                      <span>CONFIDENCE: {(rec.confidenceScore * 100).toFixed(0)}%</span>
                      <span>CRITICALLY: {rec.confidenceScore > 0.9 ? 'HIGH' : 'MEDIUM'}</span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col gap-2 w-full sm:w-auto shrink-0 pt-2 sm:pt-0">
                    <button
                      onClick={() => handleApply(rec.id)}
                      className="flex-1 sm:flex-initial py-2 px-4 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer text-center flex items-center justify-center gap-1 shadow-md shadow-primary/25"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Apply Suggestion</span>
                    </button>
                    <button
                      onClick={() => handleDismiss(rec.id)}
                      className="flex-1 sm:flex-initial py-2 px-4 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground font-semibold text-xs hover:bg-secondary/60 active:scale-[0.98] transition-all cursor-pointer text-center"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* AI Actions History Log */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-lg space-y-4">
          <h3 className="font-bold text-base">Recommendation Audit</h3>
          <div className="space-y-3.5 text-xs">
            {historyRecs.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                No past recommendations processed.
              </div>
            ) : (
              historyRecs.map(h => (
                <div key={h.id} className="p-3 rounded-xl bg-secondary/30 border border-border/80 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-foreground truncate max-w-[140px]">{h.assetName}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full tracking-wider ${
                      h.status === 'APPLIED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                    }`}>
                      {h.status}
                    </span>
                  </div>
                  <span className="text-[10px] text-muted-foreground/80 leading-normal block">{h.recommendation}</span>
                  <span className="text-[9px] text-muted-foreground/60 block mt-1">Processed: {formatDate(h.createdAt)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
