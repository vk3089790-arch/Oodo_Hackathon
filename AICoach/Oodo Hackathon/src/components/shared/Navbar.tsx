'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { mockDb, Notification } from '@/lib/mockDb';
import { LogOut, Bell, Shield, ChevronDown, Menu, User, Sparkles } from 'lucide-react';
import Link from 'next/link';

interface NavbarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export default function Navbar({ sidebarOpen, setSidebarOpen }: NavbarProps) {
  const { user, signOut, switchRole } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  // Fetch notifications for active user
  useEffect(() => {
    if (user) {
      const fetchNotifs = () => {
        const list = mockDb.getNotifications(user.id);
        setNotifications(list);
      };
      fetchNotifs();
      // Poll notifications every 8 seconds for real-time emulation
      const interval = setInterval(fetchNotifs, 8000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = () => {
    if (user) {
      mockDb.markNotificationsAsRead(user.id);
      setNotifications(mockDb.getNotifications(user.id));
    }
  };

  const handleRoleChange = (role: 'ADMIN' | 'DEPARTMENT_HEAD' | 'ASSET_MANAGER' | 'EMPLOYEE') => {
    switchRole(role);
    setShowRoleMenu(false);
  };

  return (
    <header className="h-16 border-b border-border/60 bg-card/65 backdrop-blur-md sticky top-0 z-20 px-4 md:px-6 flex items-center justify-between">
      {/* Left side: Hamburger (mobile) / Breadcrumb */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="md:hidden p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-secondary text-muted-foreground tracking-wider uppercase">
            v1.0.0
          </span>
          {user?.role && (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
              user.role === 'ADMIN' ? 'bg-primary/10 text-primary border border-primary/20' :
              user.role === 'DEPARTMENT_HEAD' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
              user.role === 'ASSET_MANAGER' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
              'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
            }`}>
              {user.role} VIEW
            </span>
          )}
        </div>
      </div>

      {/* Right side: Developer Toolbar & User Menu */}
      <div className="flex items-center gap-3">
        {/* Dev Quick Switcher */}
        <div className="relative">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border/80 bg-secondary/30 hover:bg-secondary/70 text-xs font-semibold text-muted-foreground hover:text-foreground transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-primary animate-pulse" />
            <span>Simulate Profile</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
          
          {showRoleMenu && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setShowRoleMenu(false)} />
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-border bg-popover p-1.5 shadow-xl z-40 text-sm">
                <div className="px-2 py-1 text-[10px] font-bold text-muted-foreground uppercase tracking-wider border-b border-border/60 mb-1">
                  Choose User Profile
                </div>
                <button
                  onClick={() => handleRoleChange('ADMIN')}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-secondary cursor-pointer flex flex-col ${user?.role === 'ADMIN' ? 'bg-secondary/60 text-primary font-medium' : 'text-foreground'}`}
                >
                  <span>Sarah Jenkins (Admin)</span>
                  <span className="text-[10px] text-muted-foreground">Full IT Controls</span>
                </button>
                <button
                  onClick={() => handleRoleChange('DEPARTMENT_HEAD')}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-secondary cursor-pointer flex flex-col ${user?.role === 'DEPARTMENT_HEAD' ? 'bg-secondary/60 text-primary font-medium' : 'text-foreground'}`}
                >
                  <span>Michael Chen (Dept Head)</span>
                  <span className="text-[10px] text-muted-foreground">Bookings & Operations</span>
                </button>
                <button
                  onClick={() => handleRoleChange('ASSET_MANAGER')}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-secondary cursor-pointer flex flex-col ${user?.role === 'ASSET_MANAGER' ? 'bg-secondary/60 text-primary font-medium' : 'text-foreground'}`}
                >
                  <span>Alex Rivera (Asset Mgr)</span>
                  <span className="text-[10px] text-muted-foreground">Repair Work Orders</span>
                </button>
                <button
                  onClick={() => handleRoleChange('EMPLOYEE')}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-secondary cursor-pointer flex flex-col ${user?.role === 'EMPLOYEE' ? 'bg-secondary/60 text-primary font-medium' : 'text-foreground'}`}
                >
                  <span>Emma Davis (Employee)</span>
                  <span className="text-[10px] text-muted-foreground">View & Request Bookings</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Notifications Icon with Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl border border-border/80 bg-secondary/30 text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-all relative cursor-pointer"
          >
            <Bell className="w-4.5 h-4.5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-destructive animate-ping" />
            )}
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-destructive" />
            )}
          </button>

          {showNotifications && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setShowNotifications(false)} />
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-popover p-1 shadow-xl z-40 text-sm">
                <div className="px-3 py-2 flex items-center justify-between border-b border-border/60">
                  <span className="font-semibold text-foreground">Alerts Feed</span>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[10px] text-primary hover:underline font-semibold cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto py-1">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-xs text-muted-foreground">
                      No notifications yet
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <div
                        key={notif.id}
                        className={`px-3.5 py-2.5 border-b border-border/40 last:border-b-0 hover:bg-secondary/40 transition-colors flex flex-col gap-0.5 text-left ${
                          !notif.read ? 'bg-secondary/20' : ''
                        }`}
                      >
                        <span className="font-medium text-xs text-foreground flex items-center gap-1.5">
                          {notif.type === 'ALERT' && <span className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />}
                          {notif.type === 'WARNING' && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />}
                          {notif.title}
                        </span>
                        <span className="text-[11px] text-muted-foreground">{notif.message}</span>
                        <span className="text-[9px] text-muted-foreground/60 mt-1">
                          {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))
                  )}
                </div>
                <div className="border-t border-border/60 p-2 text-center">
                  <Link
                    href="/notifications"
                    onClick={() => setShowNotifications(false)}
                    className="text-xs text-muted-foreground hover:text-foreground font-medium block"
                  >
                    View all notifications
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Logout */}
        <button
          onClick={signOut}
          className="p-2 rounded-xl border border-border/80 bg-secondary/30 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all cursor-pointer"
          title="Sign Out"
        >
          <LogOut className="w-4.5 h-4.5" />
        </button>
      </div>
    </header>
  );
}
