'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { getAssetsAction, getBookingsAction, getMaintenanceOrdersAction, getAuditLogsAction, getRecommendationsAction } from '@/lib/actions';
import { motion } from 'framer-motion';
import {
  Boxes,
  CalendarCheck,
  AlertTriangle,
  FileCheck,
  TrendingUp,
  BrainCircuit,
  Wrench,
  Clock,
  ArrowRight,
  ShieldCheck,
  Plus
} from 'lucide-react';
import Link from 'next/link';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, Cell, PieChart, Pie } from 'recharts';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    assetsCount: 0,
    bookingsCount: 0,
    maintCount: 0,
    auditCount: 0,
    utilization: 78.4,
  });
  
  const [recentAudits, setRecentAudits] = useState<any[]>([]);
  const [activeRecs, setActiveRecs] = useState<any[]>([]);
  const [monthlyTrend, setMonthlyTrend] = useState<any[]>([]);
  
  useEffect(() => {
    async function loadDashboardData() {
      const assets = await getAssetsAction();
      const bookings = await getBookingsAction();
      const maintenance = await getMaintenanceOrdersAction();
      const audits = await getAuditLogsAction();
      const recommendations = await getRecommendationsAction();

      setStats({
        assetsCount: assets.length,
        bookingsCount: bookings.filter(b => b.status === 'APPROVED').length,
        maintCount: maintenance.filter(m => m.status !== 'RESOLVED').length,
        auditCount: audits.filter(a => a.severity === 'CRITICAL').length,
        utilization: 84.6,
      });

      setRecentAudits(audits.slice(0, 4));
      setActiveRecs(recommendations.filter(r => r.status === 'ACTIVE').slice(0, 2));
    }
    loadDashboardData();

    // Dynamic Mock Chart Data
    setMonthlyTrend([
      { name: 'Jan', bookings: 24, maintenance: 4, cost: 400 },
      { name: 'Feb', bookings: 30, maintenance: 8, cost: 720 },
      { name: 'Mar', bookings: 28, maintenance: 6, cost: 580 },
      { name: 'Apr', bookings: 45, maintenance: 10, cost: 950 },
      { name: 'May', bookings: 50, maintenance: 12, cost: 1100 },
      { name: 'Jun', bookings: 62, maintenance: 7, cost: 680 },
      { name: 'Jul', bookings: 58, maintenance: 9, cost: 830 },
    ]);
  }, [user]);

  const cardsContainer = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const cardItem = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0 }
  };

  // Pie chart config for assets categories
  const categoryData = [
    { name: 'IT Hardware', value: 4 },
    { name: 'Vehicles', value: 1 },
    { name: 'Office Equip', value: 1 },
    { name: 'Infrastructure', value: 2 },
  ];
  const COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b'];

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            System <span className="gradient-text font-black">Overview</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Welcome back, <span className="text-foreground font-semibold">{user?.name}</span> ({user?.department} • {user?.role})
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/bookings">
            <button className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl border border-border bg-card hover:bg-secondary/60 transition-all cursor-pointer">
              <CalendarCheck className="w-4 h-4 text-primary" />
              <span>Reserve Resource</span>
            </button>
          </Link>
          {user?.role === 'ADMIN' && (
            <Link href="/assets">
              <button className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/20">
                <Plus className="w-4 h-4" />
                <span>Add Asset</span>
              </button>
            </Link>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <motion.div
        variants={cardsContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <motion.div variants={cardItem} className="glass-panel p-6 rounded-2xl border border-white/5 relative flex flex-col justify-between hover:border-primary/20 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Registry</span>
            <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
              <Boxes className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold tracking-tight">{stats.assetsCount}</span>
            <span className="text-xs text-muted-foreground block mt-1">Active resources listed</span>
          </div>
        </motion.div>

        <motion.div variants={cardItem} className="glass-panel p-6 rounded-2xl border border-white/5 relative flex flex-col justify-between hover:border-indigo-500/20 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active Bookings</span>
            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold tracking-tight">{stats.bookingsCount}</span>
            <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3" /> +12% this week
            </span>
          </div>
        </motion.div>

        <motion.div variants={cardItem} className="glass-panel p-6 rounded-2xl border border-white/5 relative flex flex-col justify-between hover:border-amber-500/20 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Maint. Backlog</span>
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Wrench className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold tracking-tight">{stats.maintCount}</span>
            <span className="text-xs text-muted-foreground block mt-1">Open work orders pending</span>
          </div>
        </motion.div>

        <motion.div variants={cardItem} className="glass-panel p-6 rounded-2xl border border-white/5 relative flex flex-col justify-between hover:border-red-500/20 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Security Risks</span>
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold tracking-tight">{stats.auditCount}</span>
            <span className="text-xs text-muted-foreground block mt-1">Critical alerts flagged</span>
          </div>
        </motion.div>
      </motion.div>

      {/* Charts & Graphs Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Utilization trend area chart */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-base">Resource Utilization Trends</h3>
              <p className="text-muted-foreground text-xs mt-0.5">Monthly allocation and service workload tracking</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-muted-foreground">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" /> Bookings
              </span>
              <span className="flex items-center gap-1 text-muted-foreground">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Maintenance
              </span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151', borderRadius: '10px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="bookings" stroke="hsl(var(--primary))" strokeWidth={2.5} fillOpacity={1} fill="url(#colorBookings)" />
                <Area type="monotone" dataKey="maintenance" stroke="#f59e0b" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category breakdown donut chart */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base">Asset Category Mix</h3>
            <p className="text-muted-foreground text-xs mt-0.5">Asset count distribution by department category</p>
          </div>
          <div className="h-48 flex items-center justify-center relative my-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151', borderRadius: '10px', fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center">
              <span className="text-2xl font-bold">{stats.assetsCount}</span>
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Total</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {categoryData.map((item, idx) => (
              <div key={item.name} className="flex items-center gap-1.5 text-muted-foreground">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx] }} />
                <span className="truncate">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Recommendations & Audit Logs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active AI Insights Panel */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 border-b border-border/40 pb-3">
            <h3 className="font-bold text-base flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-primary animate-pulse" />
              Active AI Recommendations
            </h3>
            {user && (user.role === 'ADMIN' || user.role === 'DEPARTMENT_HEAD') && (
              <Link href="/ai" className="text-xs text-primary hover:underline font-semibold flex items-center gap-1">
                <span>AI Insights Panel</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
          <div className="space-y-3.5 flex-1">
            {activeRecs.map(rec => (
              <div key={rec.id} className="p-3.5 rounded-xl bg-secondary/35 border border-border/80 text-xs space-y-2 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-xl pointer-events-none" />
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">{rec.assetName}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                    Confidence {(rec.confidenceScore * 100).toFixed(0)}%
                  </span>
                </div>
                <p className="text-muted-foreground leading-relaxed">{rec.recommendation}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Security / Compliance Audits */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 border-b border-border/40 pb-3">
            <h3 className="font-bold text-base flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Recent Compliance Log
            </h3>
            {user && (user.role === 'ADMIN' || user.role === 'DEPARTMENT_HEAD') && (
              <Link href="/audit" className="text-xs text-primary hover:underline font-semibold flex items-center gap-1">
                <span>View Full Log</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
          <div className="space-y-3">
            {recentAudits.map(log => (
              <div key={log.id} className="flex items-start justify-between gap-3 text-xs py-1">
                <div className="flex flex-col gap-0.5 text-left">
                  <span className="font-semibold text-foreground">{log.action.replace('_', ' ')}</span>
                  <span className="text-muted-foreground text-[11px]">{log.details}</span>
                  <span className="text-[10px] text-muted-foreground/60 mt-0.5">
                    {new Date(log.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full tracking-wider shrink-0 ${
                  log.severity === 'CRITICAL' ? 'bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse' :
                  log.severity === 'WARNING' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                  'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                }`}>
                  {log.severity}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
