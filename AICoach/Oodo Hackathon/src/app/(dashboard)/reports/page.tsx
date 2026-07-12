'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { Asset, MaintenanceOrder } from '@/lib/mockDb';
import { getAssetsAction, getMaintenanceOrdersAction } from '@/lib/actions';
import { formatCurrency, formatDate } from '@/lib/utils';
import { BarChart3, Download, TrendingUp, Calendar, DollarSign, Wrench, ShieldAlert } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, LineChart, Line, Cell, PieChart, Pie } from 'recharts';

export default function ReportsPage() {
  const { user } = useAuth();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceOrder[]>([]);
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'MAINTENANCE' | 'ALLOCATION'>('OVERVIEW');

  useEffect(() => {
    async function loadData() {
      const aList = await getAssetsAction();
      const mList = await getMaintenanceOrdersAction();
      setAssets(aList);
      setMaintenance(mList);
    }
    loadData();
  }, []);

  // --- Calculations ---
  const totalValue = assets.reduce((sum, a) => sum + a.value, 0);
  const totalRepairCost = maintenance.reduce((sum, m) => sum + m.cost, 0);
  const activeRepairsCount = maintenance.filter(m => m.status !== 'RESOLVED').length;

  // 1. Department Allocation data
  const deptDataMap: Record<string, { count: number; value: number }> = {};
  assets.forEach(asset => {
    const key = asset.category;
    if (!deptDataMap[key]) {
      deptDataMap[key] = { count: 0, value: 0 };
    }
    deptDataMap[key].count += 1;
    deptDataMap[key].value += asset.value;
  });
  
  const categorySummaryData = Object.entries(deptDataMap).map(([name, stat]) => ({
    name,
    count: stat.count,
    valuation: stat.value
  }));

  // 2. Monthly Maintenance Costs
  const monthlyCostData = [
    { month: 'Jan', value: 200, repairs: 2 },
    { month: 'Feb', value: 540, repairs: 5 },
    { month: 'Mar', value: 180, repairs: 3 },
    { month: 'Apr', value: 920, repairs: 6 },
    { month: 'May', value: 450, repairs: 4 },
    { month: 'Jun', value: 780, repairs: 8 },
    { month: 'Jul', value: totalRepairCost > 0 ? totalRepairCost : 180, repairs: activeRepairsCount + 1 },
  ];

  // 3. Asset utilization values
  const utilizationRates = [
    { name: 'Tesla Delivery Van', rate: 88, category: 'Vehicles' },
    { name: 'MacBook Pro 16"', rate: 94, category: 'IT Hardware' },
    { name: 'AWS EC2 Cluster', rate: 96, category: 'Infrastructure' },
    { name: 'Adobe Creative Suite', rate: 74, category: 'Software Licenses' },
    { name: 'iPad Pro Design Kit', rate: 68, category: 'IT Hardware' },
  ];

  // Colors
  const CHART_COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

  // --- CSV Exporter Helper ---
  const handleExportCSV = (type: 'ASSETS' | 'MAINTENANCE') => {
    let headers: string[] = [];
    let rows: string[][] = [];
    let filename = 'report.csv';

    if (type === 'ASSETS') {
      filename = `assetflow-inventory-${new Date().toISOString().split('T')[0]}.csv`;
      headers = ['Asset ID', 'Name', 'Serial Number', 'Category', 'Status', 'Location', 'Valuation'];
      rows = assets.map(a => [
        a.id,
        a.name,
        a.serialNumber,
        a.category,
        a.status,
        a.location,
        a.value.toFixed(2)
      ]);
    } else {
      filename = `assetflow-maintenance-${new Date().toISOString().split('T')[0]}.csv`;
      headers = ['Order ID', 'Asset Target', 'Title', 'Priority', 'Status', 'Cost', 'Scheduled Date'];
      rows = maintenance.map(m => [
        m.id,
        m.assetName || 'Unknown',
        m.title,
        m.priority,
        m.status,
        m.cost.toFixed(2),
        m.scheduledDate.split('T')[0]
      ]);
    }

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.map(val => `"${val.replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Analytics & <span className="gradient-text font-black">Reports</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Analyze hardware allocations, calculate maintenance depreciation, and export audits.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExportCSV('ASSETS')}
            className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl border border-border bg-card hover:bg-secondary/60 cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Inventory CSV</span>
          </button>
          <button
            onClick={() => handleExportCSV('MAINTENANCE')}
            className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl border border-border bg-card hover:bg-secondary/60 cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Repairs CSV</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel p-5 rounded-xl border border-white/5 text-left">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Total Capital Valuation</span>
          <span className="text-2xl font-bold block mt-1.5">{formatCurrency(totalValue)}</span>
          <span className="text-[10px] text-muted-foreground block mt-1">Sum of all hardware/software values</span>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-white/5 text-left">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Cumulative Repair Overhead</span>
          <span className="text-2xl font-bold block mt-1.5 text-amber-400">{formatCurrency(totalRepairCost)}</span>
          <span className="text-[10px] text-muted-foreground block mt-1">Total operational maintenance cost logged</span>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-white/5 text-left">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Average Utilization Rate</span>
          <span className="text-2xl font-bold block mt-1.5 text-emerald-400">84.2%</span>
          <span className="text-[10px] text-emerald-400/80 font-semibold flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3" /> +2.4% vs last quarter
          </span>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="flex border-b border-border/60 gap-4 text-sm font-semibold select-none">
        <button
          onClick={() => setActiveTab('OVERVIEW')}
          className={`py-2 px-1 border-b-2 cursor-pointer transition-all ${activeTab === 'OVERVIEW' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
        >
          General System Performance
        </button>
        <button
          onClick={() => setActiveTab('MAINTENANCE')}
          className={`py-2 px-1 border-b-2 cursor-pointer transition-all ${activeTab === 'MAINTENANCE' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
        >
          Maintenance Cost Analysis
        </button>
        <button
          onClick={() => setActiveTab('ALLOCATION')}
          className={`py-2 px-1 border-b-2 cursor-pointer transition-all ${activeTab === 'ALLOCATION' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
        >
          Capital Allocations
        </button>
      </div>

      {/* Tab Contents */}
      <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-xl text-left">
        {activeTab === 'OVERVIEW' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-base">Resource Utilization Index</h3>
              <p className="text-muted-foreground text-xs">Utilization coefficients for top corporate asset categories.</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
              {/* Bar Chart */}
              <div className="lg:col-span-2 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={utilizationRates} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                    <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151', borderRadius: '10px', fontSize: '11px' }} />
                    <Bar dataKey="rate" radius={[6, 6, 0, 0]}>
                      {utilizationRates.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Insights */}
              <div className="space-y-4 text-xs">
                <span className="font-bold text-foreground block">Key Utilization Insights</span>
                <div className="p-3.5 rounded-xl bg-primary/5 border border-primary/20 space-y-1">
                  <span className="font-bold text-primary">Peak Infrastructure demand:</span>
                  <span className="text-muted-foreground leading-normal block">
                    Cloud servers and software licenses average a 92% utilization index. Scale policies are advised for off-hours savings.
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-1">
                  <span className="font-bold text-amber-400">Underutilized hardware assets:</span>
                  <span className="text-muted-foreground leading-normal block">
                    Design kits and offline peripheral equipment report averages under 70%. Consider consolidation.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'MAINTENANCE' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-base">Monthly Maintenance Costs & Frequency</h3>
              <p className="text-muted-foreground text-xs">Historical ledger of repair expenses and work order occurrences.</p>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyCostData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="month" stroke="#6b7280" fontSize={10} />
                  <YAxis stroke="#6b7280" fontSize={10} />
                  <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151', borderRadius: '10px', fontSize: '11px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="value" name="Overhead Expense ($)" stroke="#f59e0b" strokeWidth={2.5} activeDot={{ r: 8 }} />
                  <Line type="monotone" dataKey="repairs" name="Resolved Tickets" stroke="#6366f1" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'ALLOCATION' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-base">Department Capital Allocation</h3>
              <p className="text-muted-foreground text-xs">Breakdown of asset values locked in different categories.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
              {/* Pie Chart */}
              <div className="lg:col-span-2 h-64 flex justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categorySummaryData}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={50}
                      paddingAngle={3}
                      dataKey="valuation"
                      nameKey="name"
                    >
                      {categorySummaryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => formatCurrency(Number(value))} contentStyle={{ background: '#111827', borderColor: '#374151', borderRadius: '10px', fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Data Table */}
              <div className="space-y-3.5 text-xs">
                <span className="font-bold text-foreground block">Allocation Registry Summary</span>
                <div className="space-y-2">
                  {categorySummaryData.map((data, idx) => (
                    <div key={data.name} className="flex items-center justify-between p-2.5 rounded-lg bg-secondary/35 border border-border/80">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: CHART_COLORS[idx] }} />
                        <span className="font-semibold">{data.name}</span>
                      </div>
                      <span className="font-bold text-foreground">{formatCurrency(data.valuation)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
