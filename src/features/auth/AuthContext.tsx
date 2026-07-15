'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'DEPARTMENT_HEAD' | 'ASSET_MANAGER' | 'EMPLOYEE';
  department: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password?: string) => Promise<boolean>;
  signUp: (email: string, name: string, department: string, password?: string) => Promise<boolean>;
  signOut: () => void;
  resetPassword: (email: string) => Promise<boolean>;
  switchRole: (role: 'ADMIN' | 'DEPARTMENT_HEAD' | 'ASSET_MANAGER' | 'EMPLOYEE') => void;
  isSimulated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Updated simulated profiles matching prisma/schema.prisma enums
const SIMULATED_PROFILES: Record<string, AuthUser> = {
  ADMIN: { id: 'usr-admin', email: 'admin@assetflow.com', name: 'Sarah Jenkins', role: 'ADMIN', department: 'IT Operations' },
  DEPARTMENT_HEAD: { id: 'usr-depthead', email: 'depthead@assetflow.com', name: 'Michael Chen', role: 'DEPARTMENT_HEAD', department: 'Facilities & Fleet' },
  ASSET_MANAGER: { id: 'usr-assetmgr', email: 'assetmgr@assetflow.com', name: 'Alex Rivera', role: 'ASSET_MANAGER', department: 'Operations Management' },
  EMPLOYEE: { id: 'usr-employee', email: 'employee@assetflow.com', name: 'Emma Davis', role: 'EMPLOYEE', department: 'Marketing & Design' },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const cookies = document.cookie.split(';');
        const sessionCookie = cookies.find(c => c.trim().startsWith('assetflow-session='));
        
        if (sessionCookie) {
          const value = decodeURIComponent(sessionCookie.split('=')[1]);
          const [id, role, email, name, department] = value.split(':');
          
          if (id && role) {
            return {
              id,
              email,
              name,
              role: role as any,
              department
            };
          }
        }
      } catch (err) {
        console.error('Failed to parse initial session cookie:', err);
      }
    }
    return null;
  });

  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (isSupabaseConfigured) {
      // Sync active Supabase session in the background
      supabase.auth.getSession().then(({ data: { session } }: any) => {
        if (session && session.user) {
          const userMeta = session.user.user_metadata || {};
          const loggedUser: AuthUser = {
            id: session.user.id,
            email: session.user.email || '',
            name: userMeta.name || session.user.email?.split('@')[0] || 'Employee',
            role: userMeta.role || 'EMPLOYEE',
            department: userMeta.department || 'General'
          };
          
          setUser(loggedUser);
          syncSessionCookie(loggedUser);
        } else {
          setUser(null);
          clearSessionCookie();
        }
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((event: any, session: any) => {
        if (session && session.user) {
          const userMeta = session.user.user_metadata || {};
          const loggedUser: AuthUser = {
            id: session.user.id,
            email: session.user.email || '',
            name: userMeta.name || session.user.email?.split('@')[0] || 'Employee',
            role: userMeta.role || 'EMPLOYEE',
            department: userMeta.department || 'General'
          };
          setUser(loggedUser);
          syncSessionCookie(loggedUser);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          clearSessionCookie();
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  const syncSessionCookie = (u: AuthUser) => {
    const cookieValue = `${u.id}:${u.role}:${u.email}:${u.name}:${u.department}`;
    document.cookie = `assetflow-session=${encodeURIComponent(cookieValue)}; path=/; max-age=86400; SameSite=Lax`;
  };

  const clearSessionCookie = () => {
    document.cookie = 'assetflow-session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  };

  const signIn = async (email: string, password = 'password123'): Promise<boolean> => {
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        const { error, data } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        
        if (error) throw error;
        
        if (data.user) {
          const userMeta = data.user.user_metadata || {};
          const loggedUser: AuthUser = {
            id: data.user.id,
            email: data.user.email || '',
            name: userMeta.name || data.user.email?.split('@')[0] || 'Employee',
            role: userMeta.role || 'EMPLOYEE',
            department: userMeta.department || 'General'
          };
          setUser(loggedUser);
          syncSessionCookie(loggedUser);
        }
      } else {
        // Find simulated profile matching email or default to employee
        let targetProfile = Object.values(SIMULATED_PROFILES).find(
          p => p.email.toLowerCase() === email.toLowerCase()
        );

        if (!targetProfile) {
          targetProfile = {
            id: `usr-${Date.now()}`,
            email: email,
            name: email.split('@')[0],
            role: 'EMPLOYEE',
            department: 'General Operations'
          };
        }

        setUser(targetProfile);
        syncSessionCookie(targetProfile);
      }
      
      router.push('/dashboard');
      router.refresh();
      return true;
    } catch (err: any) {
      setLoading(false);
      throw new Error(err.message || 'Login failed.');
    }
  };

  const signUp = async (email: string, name: string, department: string, password = 'password123'): Promise<boolean> => {
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        // Sign up with Supabase Auth (defaulting role meta data to EMPLOYEE)
        const { error, data } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              department,
              role: 'EMPLOYEE' // Enforce Employee role
            }
          }
        });

        if (error) throw error;

        if (data.user) {
          const loggedUser: AuthUser = {
            id: data.user.id,
            email: data.user.email || '',
            name,
            role: 'EMPLOYEE',
            department
          };
          setUser(loggedUser);
          syncSessionCookie(loggedUser);
        }
      } else {
        // Simulate registration
        const loggedUser: AuthUser = {
          id: `usr-${Date.now()}`,
          email,
          name,
          role: 'EMPLOYEE',
          department
        };
        setUser(loggedUser);
        syncSessionCookie(loggedUser);
      }

      router.push('/dashboard');
      router.refresh();
      return true;
    } catch (err: any) {
      setLoading(false);
      throw new Error(err.message || 'Sign up failed.');
    }
  };

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    clearSessionCookie();
    setUser(null);
    router.push('/login');
    router.refresh();
  };

  const resetPassword = async (email: string): Promise<boolean> => {
    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: (typeof window !== 'undefined' ? window.location.origin : '') + '/login?action=reset',
      });
      if (error) throw error;
      return true;
    } else {
      console.log(`Simulation: Sending password reset mail trigger to ${email}`);
      return true;
    }
  };

  const switchRole = (role: 'ADMIN' | 'DEPARTMENT_HEAD' | 'ASSET_MANAGER' | 'EMPLOYEE') => {
    // Only works in local preview / mock mode
    if (!isSupabaseConfigured) {
      const targetProfile = SIMULATED_PROFILES[role];
      setUser(targetProfile);
      syncSessionCookie(targetProfile);
      router.refresh();
    } else {
      console.warn('SwitchRole is only active in Simulation Mode.');
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, resetPassword, switchRole, isSimulated: !isSupabaseConfigured }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
