'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { mockDb, Asset, MaintenanceOrder, User } from '@/lib/mockDb';
import { getMaintenanceOrdersAction, createMaintenanceAction, updateMaintenanceAction, getAssetsAction } from '@/lib/actions';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  Wrench,
  Plus,
  X,
  AlertTriangle,
  Clock,
  CheckCircle2,
  AlertOctagon,
  UserPlus,
  DollarSign,
  Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Validation for creating maintenance order
const maintFormSchema = z.object({
  assetId: z.string().min(1, { message: 'Please select an asset to inspect/repair' }),
  assignedToId: z.string().min(1, { message: 'Please assign a technician' }),
  title: z.string().min(5, { message: 'Title must be at least 5 characters' }),
  description: z.string().min(10, { message: 'Description details must be at least 10 characters' }),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  scheduledDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Please choose a valid schedule date',
  }),
});

type MaintFormType = z.infer<typeof maintFormSchema>;

export default function MaintenancePage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<MaintenanceOrder[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [techs, setTechs] = useState<User[]>([]);
  
  // UI States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<MaintenanceOrder | null>(null);
  const [resolutionCost, setResolutionCost] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MaintFormType>({
    resolver: zodResolver(maintFormSchema),
    defaultValues: {
      assetId: '',
      assignedToId: '',
      title: '',
      description: '',
      priority: 'MEDIUM',
      scheduledDate: new Date().toISOString().split('T')[0],
    },
  });

  const reloadData = async () => {
    const list = await getMaintenanceOrdersAction();
    const assetsList = await getAssetsAction();
    setOrders(list);
    setAssets(assetsList.filter(a => a.status !== 'RETIRED' && a.status !== 'DISPOSED'));
    setTechs(mockDb.getUsers().filter(u => u.role === 'ASSET_MANAGER' || u.role === 'ADMIN'));
  };

  useEffect(() => {
    reloadData();
  }, []);

  const onSubmit = (data: MaintFormType) => {
    setErrorMsg(null);
    try {
      createMaintenanceAction({
        assetId: data.assetId,
        assignedToId: data.assignedToId,
        title: data.title,
        description: data.description,
        priority: data.priority,
        scheduledDate: new Date(data.scheduledDate).toISOString(),
      }).then(() => {
        reloadData();
        setIsAddModalOpen(false);
        reset();
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to file work order.');
    }
  };

  const handleUpdateStatus = (orderId: string, newStatus: 'IN_PROGRESS' | 'RESOLVED') => {
    if (!user) return;
    try {
      updateMaintenanceAction(orderId, {
        status: newStatus,
        cost: newStatus === 'RESOLVED' ? resolutionCost : undefined,
      }, user.id).then(() => {
        reloadData();
        setSelectedOrder(null);
      });
      setResolutionCost(0);
    } catch (err: any) {
      alert(err.message || 'Action failed.');
    }
  };

  // Filter orders based on user role (Technicians only see theirs, admins/managers see all)
  const displayedOrders = orders.filter(o =>
    user?.role === 'ADMIN' || user?.role === 'DEPARTMENT_HEAD' || o.assignedToId === user?.id
  ).sort((a,b) => {
    // Sort critical and high priorities first
    const priorityWeights = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
    return priorityWeights[b.priority] - priorityWeights[a.priority];
  });

  const getPriorityBadge = (priority: MaintenanceOrder['priority']) => {
    switch (priority) {
      case 'LOW':
        return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-500/10 text-slate-400 border border-slate-500/20 uppercase tracking-wider">Low</span>;
      case 'MEDIUM':
        return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-wider">Medium</span>;
      case 'HIGH':
        return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-wider animate-pulse">High</span>;
      case 'CRITICAL':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/25 uppercase tracking-wider animate-bounce">
            <AlertOctagon className="w-3 h-3" /> Critical
          </span>
        );
    }
  };

  const getStatusBadge = (status: MaintenanceOrder['status']) => {
    switch (status) {
      case 'OPEN':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/25 uppercase tracking-wider">
            <Clock className="w-3 h-3" /> Open Dispatch
          </span>
        );
      case 'IN_PROGRESS':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 uppercase tracking-wider animate-pulse">
            <Briefcase className="w-3 h-3" /> In Repair
          </span>
        );
      case 'RESOLVED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 uppercase tracking-wider">
            <CheckCircle2 className="w-3 h-3" /> Resolved
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Maintenance & <span className="gradient-text font-black">Repairs</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Assign work orders, track repair status, and audit resource costs.
          </p>
        </div>
        {(user?.role === 'ADMIN' || user?.role === 'DEPARTMENT_HEAD') && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-xl bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md shadow-primary/20"
          >
            <Plus className="w-4 h-4" />
            <span>New Work Order</span>
          </button>
        )}
      </div>

      {/* Grid containing tickets & technician details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Work Orders List */}
        <div className="lg:col-span-2 glass-panel rounded-2xl border border-white/5 overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-secondary/40 border-b border-border/60 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  <th className="px-5 py-4">Title / Asset</th>
                  <th className="px-4 py-4">Assignee</th>
                  <th className="px-4 py-4">Priority</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4 text-right">Cost</th>
                  <th className="px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {displayedOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-muted-foreground text-xs font-medium">
                      No active maintenance orders assigned.
                    </td>
                  </tr>
                ) : (
                  displayedOrders.map(order => (
                    <tr
                      key={order.id}
                      onClick={() => setSelectedOrder(order)}
                      className={`hover:bg-secondary/20 transition-colors cursor-pointer ${
                        selectedOrder?.id === order.id ? 'bg-secondary/40' : ''
                      }`}
                    >
                      <td className="px-5 py-4">
                        <div className="flex flex-col text-left">
                          <span className="font-semibold text-foreground text-sm">{order.title}</span>
                          <span className="text-[10px] text-muted-foreground mt-0.5">Asset: {order.assetName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-muted-foreground">
                        {order.assignedToName}
                      </td>
                      <td className="px-4 py-4">
                        {getPriorityBadge(order.priority)}
                      </td>
                      <td className="px-4 py-4">
                        {getStatusBadge(order.status)}
                      </td>
                      <td className="px-4 py-4 text-right font-bold text-foreground">
                        {order.cost > 0 ? formatCurrency(order.cost) : '—'}
                      </td>
                      <td className="px-5 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-1.5">
                          {order.status === 'OPEN' && (
                            <button
                              onClick={() => handleUpdateStatus(order.id, 'IN_PROGRESS')}
                              className="px-2 py-1 text-[10px] font-bold rounded bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 cursor-pointer uppercase transition-colors"
                            >
                              Start
                            </button>
                          )}
                          {order.status === 'IN_PROGRESS' && (
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="px-2 py-1 text-[10px] font-bold rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 cursor-pointer uppercase transition-colors"
                            >
                              Resolve
                            </button>
                          )}
                          {order.status === 'RESOLVED' && (
                            <span className="text-[10px] text-muted-foreground/60 font-bold uppercase">Closed</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Technician Detail Panel */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-lg text-left">
          <AnimatePresence mode="wait">
            {selectedOrder ? (
              <motion.div
                key={selectedOrder.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-5"
              >
                <div className="flex items-center justify-between border-b border-border/40 pb-3">
                  <div className="flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-primary" />
                    <h3 className="font-bold text-base">Work Order Details</h3>
                  </div>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <span className="text-muted-foreground font-medium block">Title</span>
                    <span className="font-semibold text-foreground text-sm">{selectedOrder.title}</span>
                  </div>

                  <div>
                    <span className="text-muted-foreground font-medium block">Inspection Description</span>
                    <p className="font-medium text-foreground leading-relaxed mt-1">{selectedOrder.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-muted-foreground font-medium block">Asset Tag</span>
                      <span className="font-semibold text-foreground">{selectedOrder.assetName}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground font-medium block">Priority Level</span>
                      <div className="mt-1">{getPriorityBadge(selectedOrder.priority)}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-muted-foreground font-medium block">Technician Assignee</span>
                      <span className="font-semibold text-foreground">{selectedOrder.assignedToName}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground font-medium block">Scheduled Date</span>
                      <span className="font-semibold text-foreground">{formatDate(selectedOrder.scheduledDate)}</span>
                    </div>
                  </div>

                  {selectedOrder.status === 'RESOLVED' && selectedOrder.completedDate && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-1">
                      <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Issue Resolved
                      </span>
                      <span className="text-muted-foreground block text-[11px]">
                        Resolution logged on {formatDate(selectedOrder.completedDate)} with a final hardware/part cost of{' '}
                        <strong className="text-foreground">{formatCurrency(selectedOrder.cost)}</strong>.
                      </span>
                    </div>
                  )}

                  {selectedOrder.status !== 'RESOLVED' && (
                    <div className="pt-4 border-t border-border/40 space-y-4">
                      <span className="font-bold text-foreground block">Technician Resolution Actions</span>
                      
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-muted-foreground uppercase"> logged repair cost (USD)</label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground font-bold">$</span>
                          <input
                            type="number"
                            placeholder="0.00"
                            value={resolutionCost}
                            onChange={(e) => setResolutionCost(Number(e.target.value))}
                            className="w-full pl-7 pr-4 py-2 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex gap-2">
                        {selectedOrder.status === 'OPEN' && (
                          <button
                            onClick={() => handleUpdateStatus(selectedOrder.id, 'IN_PROGRESS')}
                            className="flex-1 py-2 px-3 text-xs font-semibold rounded-lg bg-primary text-primary-foreground hover:opacity-90 cursor-pointer text-center"
                          >
                            Mark In Progress
                          </button>
                        )}
                        <button
                          onClick={() => handleUpdateStatus(selectedOrder.id, 'RESOLVED')}
                          className="flex-1 py-2 px-3 text-xs font-semibold rounded-lg bg-emerald-500 text-emerald-foreground hover:opacity-90 cursor-pointer text-center"
                        >
                          Complete & Close
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center gap-3 text-muted-foreground text-xs py-10">
                <Wrench className="w-12 h-12 text-muted-foreground/30 stroke-[1.5]" />
                <p>Select a maintenance ticket from the table list to assign workers, log spare part bills, or close out resolutions.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Dispatch Ticket Modal dialog */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center z-50 px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.65 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)}
              className="fixed inset-0 bg-black"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel w-full max-w-lg p-6 rounded-2xl border border-white/5 shadow-2xl relative z-10 text-left overflow-y-auto max-h-[90vh]"
            >
              <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
                <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Wrench className="w-5 h-5 text-primary" />
                  <span>Dispatch Maintenance Order</span>
                </h3>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {errorMsg && (
                <div className="mb-4 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Select Asset */}
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Asset / Equipment Target</label>
                  <select
                    className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground cursor-pointer"
                    {...register('assetId')}
                  >
                    <option value="">-- Choose Asset --</option>
                    {assets.map(asset => (
                      <option key={asset.id} value={asset.id}>
                        {asset.name} ({asset.category} - {asset.location})
                      </option>
                    ))}
                  </select>
                  {errors.assetId && <p className="text-destructive text-xs mt-1">{errors.assetId.message}</p>}
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Assign To */}
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Assign Technician</label>
                    <select
                      className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground cursor-pointer"
                      {...register('assignedToId')}
                    >
                      <option value="">-- Choose Tech --</option>
                      {techs.map(tech => (
                        <option key={tech.id} value={tech.id}>
                          {tech.name} ({tech.role})
                        </option>
                      ))}
                    </select>
                    {errors.assignedToId && <p className="text-destructive text-xs mt-1">{errors.assignedToId.message}</p>}
                  </div>

                  {/* Priority */}
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Priority Urgency</label>
                    <select
                      className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground cursor-pointer"
                      {...register('priority')}
                    >
                      <option value="LOW">LOW</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="HIGH">HIGH</option>
                      <option value="CRITICAL">CRITICAL</option>
                    </select>
                  </div>
                </div>

                {/* Ticket Title */}
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Work Order Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Replace flickering bulb in Conference Room"
                    className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    {...register('title')}
                  />
                  {errors.title && <p className="text-destructive text-xs mt-1">{errors.title.message}</p>}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Inspection & Damage Details</label>
                  <textarea
                    placeholder="Please specify structural breakdown details, server hardware indicators, or failure logs..."
                    rows={3}
                    className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    {...register('description')}
                  />
                  {errors.description && <p className="text-destructive text-xs mt-1">{errors.description.message}</p>}
                </div>

                {/* Schedule Date */}
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Target Schedule Date</label>
                  <input
                    type="date"
                    className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
                    {...register('scheduledDate')}
                  />
                  {errors.scheduledDate && <p className="text-destructive text-xs mt-1">{errors.scheduledDate.message}</p>}
                </div>

                <div className="pt-4 border-t border-border mt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="flex-1 py-3 px-4 rounded-xl border border-border bg-transparent text-foreground hover:bg-secondary transition-all cursor-pointer font-semibold text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 px-4 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-all cursor-pointer font-semibold text-sm shadow-md shadow-primary/20"
                  >
                    Dispatch Order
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
