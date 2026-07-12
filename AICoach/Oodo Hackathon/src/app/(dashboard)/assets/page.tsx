'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { Asset, AssetStatus } from '@/lib/mockDb';
import { getAssetsAction, createAssetAction, deleteAssetAction } from '@/lib/actions';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  Boxes,
  Search,
  SlidersHorizontal,
  Plus,
  Trash2,
  Calendar,
  DollarSign,
  Tag,
  MapPin,
  Barcode,
  X,
  Eye,
  CheckCircle,
  AlertTriangle,
  HeartPulse,
  Wrench,
  Ban
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Schema for asset creation form
const assetFormSchema = z.object({
  name: z.string().min(3, { message: 'Asset Name must be at least 3 characters' }),
  serialNumber: z.string().min(4, { message: 'Serial number must be at least 4 characters' }),
  category: z.string().min(2, { message: 'Please specify a category' }),
  location: z.string().min(2, { message: 'Please specify a physical or network location' }),
  value: z.coerce.number().min(1, { message: 'Asset value must be positive' }),
  purchaseDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Please select a valid purchase date',
  }),
});

type AssetFormType = z.infer<typeof assetFormSchema>;

export default function AssetsPage() {
  const { user } = useAuth();
  const [assets, setAssets] = useState<Asset[]>([]);
  
  // Search & Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  
  // Modal & Drawer State
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(assetFormSchema),
    defaultValues: {
      name: '',
      serialNumber: '',
      category: 'IT Hardware',
      location: '',
      value: 0,
      purchaseDate: new Date().toISOString().split('T')[0],
    },
  });

  // Fetch list on load
  const reloadAssets = async () => {
    const list = await getAssetsAction();
    setAssets(list);
  };

  useEffect(() => {
    reloadAssets();
  }, []);

  // Form Submit Handler
  const onSubmit = (data: any) => {
    setErrorMsg(null);
    try {
      // Check if serial already exists
      const existing = assets.find(a => a.serialNumber.toLowerCase() === data.serialNumber.toLowerCase());
      if (existing) {
        throw new Error(`An asset with Serial Number ${data.serialNumber} already exists in the system.`);
      }

      createAssetAction({
        name: data.name,
        serialNumber: data.serialNumber,
        category: data.category,
        location: data.location,
        value: data.value,
        purchaseDate: data.purchaseDate,
      }).then(() => {
        reloadAssets();
        setIsAddDrawerOpen(false);
        reset();
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to register the new asset.');
    }
  };

  // Delete Handler
  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent modal opening
    if (confirm('Are you sure you want to retire and remove this asset from active inventory?')) {
      await deleteAssetAction(id);
      await reloadAssets();
      if (selectedAsset?.id === id) {
        setSelectedAsset(null);
      }
    }
  };

  // Filtering Logic
  const filteredAssets = assets.filter(asset => {
    const matchesSearch =
      asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.serialNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.location.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesCategory = selectedCategory === 'ALL' || asset.category === selectedCategory;
    const matchesStatus = selectedStatus === 'ALL' || asset.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const categories = ['ALL', ...Array.from(new Set(assets.map(a => a.category)))];
  const statuses = ['ALL', 'AVAILABLE', 'BOOKED', 'IN_MAINTENANCE', 'RETIRED'];

  const getStatusBadge = (status: AssetStatus) => {
    switch (status) {
      case 'AVAILABLE':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-wider">
            <CheckCircle className="w-3 h-3" /> Available
          </span>
        );
      case 'BOOKED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
            <Eye className="w-3 h-3" /> Booked
          </span>
        );
      case 'IN_MAINTENANCE':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-wider animate-pulse">
            <Wrench className="w-3 h-3" /> In Repair
          </span>
        );
      case 'RETIRED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-500/10 text-slate-400 border border-slate-500/20 uppercase tracking-wider">
            <Ban className="w-3 h-3" /> Retired
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Assets <span className="gradient-text font-black">Registry</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Browse physical systems, software packages, and network nodes.
          </p>
        </div>
        {user && user.role === 'ADMIN' && (
          <button
            onClick={() => setIsAddDrawerOpen(true)}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-xl bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md shadow-primary/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Asset</span>
          </button>
        )}
      </div>

      {/* Filter toolbar */}
      <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:max-w-xs">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search name, serial, location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border bg-secondary/35 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
          />
        </div>

        {/* Categories / Statuses selectors */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 text-xs text-muted-foreground w-full sm:w-auto">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </div>

          <div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
            {/* Category Dropdown */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 rounded-lg border bg-secondary/35 border-border/80 text-xs focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              {categories.filter(c => c !== 'ALL').map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            {/* Status Dropdown */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 rounded-lg border bg-secondary/35 border-border/80 text-xs focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              {statuses.filter(s => s !== 'ALL').map(stat => (
                <option key={stat} value={stat}>{stat.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid: Table & Details Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Table container */}
        <div className="lg:col-span-2 glass-panel rounded-2xl border border-white/5 overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-secondary/40 border-b border-border/60 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  <th className="px-5 py-4">Asset Details</th>
                  <th className="px-4 py-4">Category</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4 text-right">Value</th>
                  {user?.role === 'ADMIN' && <th className="px-5 py-4 text-center">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {filteredAssets.length === 0 ? (
                  <tr>
                    <td colSpan={user?.role === 'ADMIN' ? 5 : 4} className="px-5 py-12 text-center text-muted-foreground text-xs font-medium">
                      No assets found matching the search configuration.
                    </td>
                  </tr>
                ) : (
                  filteredAssets.map(asset => (
                    <tr
                      key={asset.id}
                      onClick={() => setSelectedAsset(asset)}
                      className={`hover:bg-secondary/30 transition-colors cursor-pointer ${
                        selectedAsset?.id === asset.id ? 'bg-secondary/50' : ''
                      }`}
                    >
                      <td className="px-5 py-4">
                        <div className="flex flex-col text-left">
                          <span className="font-semibold text-foreground text-sm leading-snug">{asset.name}</span>
                          <span className="text-[10px] text-muted-foreground font-mono mt-0.5">{asset.serialNumber}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-muted-foreground">
                        {asset.category}
                      </td>
                      <td className="px-4 py-4">
                        {getStatusBadge(asset.status)}
                      </td>
                      <td className="px-4 py-4 text-right font-bold text-foreground">
                        {formatCurrency(asset.value)}
                      </td>
                      {user?.role === 'ADMIN' && (
                        <td className="px-5 py-4 text-center">
                          <button
                            onClick={(e) => handleDelete(asset.id, e)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                            title="Retire Asset"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dynamic Detail Sidecard */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-lg">
          <AnimatePresence mode="wait">
            {selectedAsset ? (
              <motion.div
                key={selectedAsset.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 text-left"
              >
                <div className="flex items-center justify-between border-b border-border/40 pb-4">
                  <div className="flex items-center gap-2">
                    <Boxes className="w-5 h-5 text-primary" />
                    <h3 className="font-bold text-base truncate max-w-[180px]">{selectedAsset.name}</h3>
                  </div>
                  <button
                    onClick={() => setSelectedAsset(null)}
                    className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3 text-xs">
                    <Barcode className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <span className="text-muted-foreground block font-medium">Serial Number</span>
                      <span className="font-semibold text-foreground font-mono">{selectedAsset.serialNumber}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-xs">
                    <Tag className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <span className="text-muted-foreground block font-medium">Department Category</span>
                      <span className="font-semibold text-foreground">{selectedAsset.category}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-xs">
                    <MapPin className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <span className="text-muted-foreground block font-medium">Physical Location</span>
                      <span className="font-semibold text-foreground">{selectedAsset.location}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-xs">
                    <DollarSign className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <span className="text-muted-foreground block font-medium">Valuation Cost</span>
                      <span className="font-semibold text-foreground">{formatCurrency(selectedAsset.value)}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-xs">
                    <Calendar className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <span className="text-muted-foreground block font-medium">Acquisition Date</span>
                      <span className="font-semibold text-foreground">{formatDate(selectedAsset.purchaseDate)}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-xs">
                    <HeartPulse className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <span className="text-muted-foreground block font-medium">Asset Status</span>
                      <div className="mt-1">{getStatusBadge(selectedAsset.status)}</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center gap-3 text-muted-foreground text-xs py-10">
                <Boxes className="w-12 h-12 text-muted-foreground/30 stroke-[1.5]" />
                <p>Select an asset from the table to view complete technical details, service health records, and current owner information.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Drawer overlay for Adding Asset */}
      <AnimatePresence>
        {isAddDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddDrawerOpen(false)}
              className="fixed inset-0 bg-black z-40"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 h-full w-full max-w-md bg-card border-l border-border shadow-2xl p-6 z-50 flex flex-col text-left overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
                <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Boxes className="w-5 h-5 text-primary" />
                  <span>Register Asset</span>
                </h3>
                <button
                  onClick={() => setIsAddDrawerOpen(false)}
                  className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {errorMsg && (
                <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Asset Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Dell PowerEdge Server v4"
                      className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      {...register('name')}
                    />
                    {errors.name && <p className="text-destructive text-xs mt-1">{errors.name.message}</p>}
                  </div>

                  {/* Serial */}
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Serial Number / Asset Tag</label>
                    <input
                      type="text"
                      placeholder="e.g. SN-998822-IT"
                      className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      {...register('serialNumber')}
                    />
                    {errors.serialNumber && <p className="text-destructive text-xs mt-1">{errors.serialNumber.message}</p>}
                  </div>

                  {/* Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    {/* Category Selection */}
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Category</label>
                      <select
                        className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground cursor-pointer"
                        {...register('category')}
                      >
                        <option value="IT Hardware">IT Hardware</option>
                        <option value="Vehicles">Vehicles</option>
                        <option value="Infrastructure">Infrastructure</option>
                        <option value="Office Equipment">Office Equipment</option>
                        <option value="Software Licenses">Software Licenses</option>
                      </select>
                    </div>

                    {/* Value */}
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Value (USD)</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                        {...register('value')}
                      />
                      {errors.value && <p className="text-destructive text-xs mt-1">{errors.value.message}</p>}
                    </div>
                  </div>

                  {/* Location */}
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Location</label>
                    <input
                      type="text"
                      placeholder="e.g. HQ - Server Room 2"
                      className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      {...register('location')}
                    />
                    {errors.location && <p className="text-destructive text-xs mt-1">{errors.location.message}</p>}
                  </div>

                  {/* Purchase Date */}
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Acquisition Date</label>
                    <input
                      type="date"
                      className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
                      {...register('purchaseDate')}
                    />
                    {errors.purchaseDate && <p className="text-destructive text-xs mt-1">{errors.purchaseDate.message}</p>}
                  </div>
                </div>

                <div className="pt-6 border-t border-border mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddDrawerOpen(false)}
                    className="flex-1 py-3 px-4 rounded-xl border border-border bg-transparent text-foreground hover:bg-secondary transition-all cursor-pointer font-semibold text-sm text-center"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 px-4 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-all cursor-pointer font-semibold text-sm shadow-md shadow-primary/20"
                  >
                    Save Asset
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
