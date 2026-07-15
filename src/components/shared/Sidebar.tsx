'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/features/auth/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Boxes,
  CalendarDays,
  Wrench,
  ShieldCheck,
  BarChart3,
  BrainCircuit,
  ChevronLeft,
  ChevronRight,
  Shield,
  Bell,
  Menu
} from 'lucide-react';

interface SidebarItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  roles: ('ADMIN' | 'DEPARTMENT_HEAD' | 'ASSET_MANAGER' | 'EMPLOYEE')[];
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'DEPARTMENT_HEAD', 'ASSET_MANAGER', 'EMPLOYEE'] },
  { name: 'Assets Registry', href: '/assets', icon: Boxes, roles: ['ADMIN', 'DEPARTMENT_HEAD', 'ASSET_MANAGER', 'EMPLOYEE'] },
  { name: 'Bookings & Res', href: '/bookings', icon: CalendarDays, roles: ['ADMIN', 'DEPARTMENT_HEAD', 'ASSET_MANAGER', 'EMPLOYEE'] },
  { name: 'Maintenance', href: '/maintenance', icon: Wrench, roles: ['ADMIN', 'DEPARTMENT_HEAD', 'ASSET_MANAGER'] },
  { name: 'Audit & Security', href: '/audit', icon: ShieldCheck, roles: ['ADMIN', 'DEPARTMENT_HEAD'] },
  { name: 'Analytics & Reports', href: '/reports', icon: BarChart3, roles: ['ADMIN', 'DEPARTMENT_HEAD', 'ASSET_MANAGER'] },
  { name: 'AI Optimization', href: '/ai', icon: BrainCircuit, roles: ['ADMIN', 'DEPARTMENT_HEAD'] },
];

export default function Sidebar({ isOpen, setIsOpen }: { isOpen: boolean; setIsOpen: (open: boolean) => void }) {
  const pathname = usePathname();
  const { user } = useAuth();
  
  // Filter sidebar navigation items based on user role
  const filteredItems = SIDEBAR_ITEMS.filter(item => 
    user && item.roles.includes(user.role)
  );

  return (
    <motion.div
      animate={{ width: isOpen ? 260 : 76 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="hidden md:flex flex-col h-screen sticky top-0 left-0 bg-card border-r border-border/80 z-25 overflow-y-auto shrink-0 select-none"
    >
      {/* Sidebar Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-border/60">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 shrink-0">
            <Shield className="w-5 h-5 text-primary" />
          </div>
          <AnimatePresence>
            {isOpen && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="font-bold text-lg bg-gradient-to-r from-primary to-indigo-400 bg-clip-text text-transparent truncate"
              >
                AssetFlow
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground cursor-pointer"
        >
          {isOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 px-3 py-6 space-y-1.5">
        {filteredItems.map(item => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={`flex items-center gap-4 px-3.5 py-3 rounded-xl text-sm font-medium transition-all group relative cursor-pointer ${
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/40'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-105 ${isActive ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-foreground'}`} />
                <AnimatePresence>
                  {isOpen && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="truncate"
                    >
                      {item.name}
                    </motion.span>
                  )}
                </AnimatePresence>
                {!isOpen && (
                  <div className="absolute left-16 bg-popover text-popover-foreground border border-border text-xs px-2.5 py-1.5 rounded-lg font-medium shadow-md opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 transition-all z-50">
                    {item.name}
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Sidebar Footer */}
      {user && (
        <div className="p-4 border-t border-border/60">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center font-bold text-primary shrink-0 text-sm">
              {user.name.split(' ').map(n => n[0]).join('')}
            </div>
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col text-left overflow-hidden"
                >
                  <span className="text-xs font-semibold text-foreground truncate">{user.name}</span>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider truncate">{user.role}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </motion.div>
  );
}
