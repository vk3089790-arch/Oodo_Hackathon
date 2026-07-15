'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { Asset, Booking } from '@/lib/mockDb';
import { getBookingsAction, createBookingAction, updateBookingStatusAction, getAssetsAction } from '@/lib/actions';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { formatDateTime, formatDate } from '@/lib/utils';
import {
  CalendarDays,
  Plus,
  X,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  Play,
  BookmarkCheck,
  FileSpreadsheet
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const bookingFormSchema = z.object({
  assetId: z.string().min(1, { message: 'Please select an asset to reserve' }),
  startDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Select a valid start date',
  }),
  endDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Select a valid end date',
  }),
  purpose: z.string().min(5, { message: 'Please state the reservation purpose (min 5 chars)' }),
});

type BookingFormType = z.infer<typeof bookingFormSchema>;

export default function BookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  
  // Modals & UI States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BookingFormType>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      assetId: '',
      startDate: new Date().toISOString().split('T')[0] + 'T09:00',
      endDate: new Date().toISOString().split('T')[0] + 'T17:00',
      purpose: '',
    },
  });

  const reloadData = async () => {
    const bList = await getBookingsAction();
    const aList = await getAssetsAction();
    setBookings(bList);
    setAssets(aList.filter(a => a.status !== 'RETIRED' && a.status !== 'DISPOSED'));
  };

  useEffect(() => {
    reloadData();
  }, []);

  const onSubmit = (data: BookingFormType) => {
    setErrorMsg(null);
    if (!user) return;
    try {
      // Validate dates
      if (new Date(data.startDate) >= new Date(data.endDate)) {
        throw new Error('End date must occur after the start date.');
      }

      createBookingAction({
        assetId: data.assetId,
        userId: user.id,
        startDate: new Date(data.startDate).toISOString(),
        endDate: new Date(data.endDate).toISOString(),
        purpose: data.purpose,
        status: user.role === 'ADMIN' || user.role === 'DEPARTMENT_HEAD' ? 'APPROVED' : 'PENDING',
      }).then(() => {
        reloadData();
        setIsAddModalOpen(false);
        reset();
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit booking reservation.');
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED') => {
    if (!user) return;
    try {
      await updateBookingStatusAction(id, newStatus, user.id);
      await reloadData();
    } catch (err: any) {
      alert(err.message || 'Action failed.');
    }
  };

  // Filter bookings based on user role (Employees only see their own, managers/admins see all)
  const displayedBookings = bookings.filter(b => 
    user?.role === 'ADMIN' || user?.role === 'DEPARTMENT_HEAD' || b.userId === user?.id
  ).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const getStatusBadge = (status: Booking['status']) => {
    switch (status) {
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-wider">
            <Clock className="w-3 h-3" /> Pending Review
          </span>
        );
      case 'APPROVED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider animate-pulse">
            <BookmarkCheck className="w-3 h-3" /> Active Check-Out
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 uppercase tracking-wider">
            <XCircle className="w-3 h-3" /> Rejected
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-wider">
            <CheckCircle2 className="w-3 h-3" /> Returned & Verified
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Resource <span className="gradient-text font-black">Bookings</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Reserve vehicles, computing modules, lab rooms, and enterprise devices.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-xl bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md shadow-primary/20"
        >
          <Plus className="w-4 h-4" />
          <span>New Reservation</span>
        </button>
      </div>

      {/* Grid listing */}
      <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-secondary/40 border-b border-border/60 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                <th className="px-5 py-4">Reserved Asset</th>
                <th className="px-4 py-4">Requested By</th>
                <th className="px-4 py-4">Timeframe</th>
                <th className="px-4 py-4">Purpose</th>
                <th className="px-4 py-4">Status</th>
                {(user?.role === 'ADMIN' || user?.role === 'DEPARTMENT_HEAD') && (
                  <th className="px-5 py-4 text-center">Approve Queue</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {displayedBookings.length === 0 ? (
                <tr>
                  <td colSpan={user?.role !== 'EMPLOYEE' ? 6 : 5} className="px-5 py-12 text-center text-muted-foreground text-xs font-medium">
                    No bookings logged under your profile or department.
                  </td>
                </tr>
              ) : (
                displayedBookings.map(booking => (
                  <tr key={booking.id} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-5 py-4 font-semibold text-foreground text-sm">
                      {booking.assetName}
                    </td>
                    <td className="px-4 py-4 text-xs font-medium text-muted-foreground">
                      {booking.userName}
                    </td>
                    <td className="px-4 py-4 text-xs font-medium text-muted-foreground space-y-0.5">
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-muted-foreground font-bold uppercase w-8">From:</span>
                        <span>{formatDateTime(booking.startDate)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-muted-foreground font-bold uppercase w-8">To:</span>
                        <span>{formatDateTime(booking.endDate)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs text-muted-foreground max-w-[200px] truncate" title={booking.purpose}>
                      {booking.purpose}
                    </td>
                    <td className="px-4 py-4">
                      {getStatusBadge(booking.status)}
                    </td>
                    {(user?.role === 'ADMIN' || user?.role === 'DEPARTMENT_HEAD') && (
                      <td className="px-5 py-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {booking.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(booking.id, 'APPROVED')}
                                className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 cursor-pointer uppercase transition-colors"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(booking.id, 'REJECTED')}
                                className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 cursor-pointer uppercase transition-colors"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {booking.status === 'APPROVED' && (
                            <button
                              onClick={() => handleUpdateStatus(booking.id, 'COMPLETED')}
                              className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20 cursor-pointer uppercase transition-colors flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Return Asset
                            </button>
                          )}
                          {booking.status === 'COMPLETED' && (
                            <span className="text-[10px] font-bold text-muted-foreground/60 uppercase">Cleared</span>
                          )}
                          {booking.status === 'REJECTED' && (
                            <span className="text-[10px] font-bold text-muted-foreground/60 uppercase">Rejected</span>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resource Reservation Modal Dialog */}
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
                  <CalendarDays className="w-5 h-5 text-primary" />
                  <span>Reserve Resource</span>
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
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Available Asset / Resource</label>
                  <select
                    className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground cursor-pointer"
                    {...register('assetId')}
                  >
                    <option value="">-- Choose Asset --</option>
                    {assets.map(asset => (
                      <option key={asset.id} value={asset.id}>
                        {asset.name} ({asset.category} - {asset.location} - Status: {asset.status})
                      </option>
                    ))}
                  </select>
                  {errors.assetId && <p className="text-destructive text-xs mt-1">{errors.assetId.message}</p>}
                </div>

                {/* Grid dates */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Start Date */}
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Start Date & Time</label>
                    <input
                      type="datetime-local"
                      className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
                      {...register('startDate')}
                    />
                    {errors.startDate && <p className="text-destructive text-xs mt-1">{errors.startDate.message}</p>}
                  </div>

                  {/* End Date */}
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">End Date & Time</label>
                    <input
                      type="datetime-local"
                      className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
                      {...register('endDate')}
                    />
                    {errors.endDate && <p className="text-destructive text-xs mt-1">{errors.endDate.message}</p>}
                  </div>
                </div>

                {/* Purpose */}
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Purpose & Event Logistics</label>
                  <textarea
                    placeholder="Provide details about what this asset will be used for..."
                    rows={3}
                    className="w-full p-2.5 rounded-xl border bg-secondary/40 border-border/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    {...register('purpose')}
                  />
                  {errors.purpose && <p className="text-destructive text-xs mt-1">{errors.purpose.message}</p>}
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
                    Request Reservation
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
