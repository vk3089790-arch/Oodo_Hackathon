'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { Notification } from '@/lib/mockDb';
import { getNotificationsAction, markNotificationsAsReadAction } from '@/lib/actions';
import { formatDate } from '@/lib/utils';
import { Bell, CheckCheck, Trash2, Info, AlertTriangle, AlertOctagon } from 'lucide-react';

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const reloadData = async () => {
    if (user) {
      const list = await getNotificationsAction(user.id);
      setNotifications(list);
    }
  };

  useEffect(() => {
    reloadData();
  }, [user]);

  const handleMarkAllRead = async () => {
    if (user) {
      await markNotificationsAsReadAction(user.id);
      await reloadData();
    }
  };

  const getNotifIcon = (type: string) => {
    switch (type) {
      case 'ALERT':
        return (
          <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 shrink-0">
            <AlertOctagon className="w-5 h-5" />
          </div>
        );
      case 'WARNING':
        return (
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
        );
      default:
        return (
          <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary shrink-0">
            <Info className="w-5 h-5" />
          </div>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Notifications <span className="gradient-text font-black">Feed</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Complete inbox logs of asset requests, maintenance dispatches, and compliance checks.
          </p>
        </div>
        
        {notifications.some(n => !n.read) && (
          <button
            onClick={handleMarkAllRead}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl border border-border bg-card hover:bg-secondary/60 cursor-pointer transition-colors"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {/* Inbox logs list */}
      <div className="space-y-3.5">
        {notifications.length === 0 ? (
          <div className="glass-panel p-16 text-center text-muted-foreground text-sm rounded-2xl border border-white/5">
            <Bell className="w-12 h-12 text-muted-foreground/30 mx-auto stroke-[1.5] mb-3" />
            <p>Your notifications feed is currently empty.</p>
          </div>
        ) : (
          notifications.map(notif => (
            <div
              key={notif.id}
              className={`glass-panel p-4 rounded-xl border transition-all flex gap-4 items-start ${
                !notif.read ? 'border-primary/20 bg-primary/5' : 'border-white/5'
              }`}
            >
              {getNotifIcon(notif.type)}
              <div className="space-y-1 flex-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground text-sm leading-snug">{notif.title}</span>
                  <span className="text-muted-foreground text-[10px]">{formatDate(notif.createdAt)}</span>
                </div>
                <p className="text-muted-foreground leading-relaxed font-medium">{notif.message}</p>
                {!notif.read && (
                  <span className="inline-block mt-2 text-[9px] font-black uppercase text-primary tracking-wider animate-pulse">
                    New Alert
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
