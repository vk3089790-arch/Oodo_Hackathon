'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/features/auth/AuthContext';
import { KeyRound, Mail, Shield, ShieldAlert, UserCheck, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

const loginSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid enterprise email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
});

type LoginSchemaType = z.infer<typeof loginSchema>;

function LoginForm() {
  const { signIn, isSimulated } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const searchParams = useSearchParams();

  useEffect(() => {
    const action = searchParams.get('action');
    if (action === 'reset') {
      setInfo('Password reset link processed successfully. Please login using your new password.');
    }
  }, [searchParams]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginSchemaType) => {
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      await signIn(data.email, data.password);
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Verify credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickLogin = (email: string) => {
    setValue('email', email);
    setValue('password', 'password123');
    onSubmit({ email, password: 'password123' });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-radial from-slate-900 via-background to-black">
      {/* Background circles */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 border border-primary/20 mb-3 shadow-inner shadow-primary/20 animate-pulse">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            <span className="gradient-text font-black">AssetFlow</span>
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Enterprise Asset & Resource Intelligence Portal
          </p>
        </div>

        {/* Card */}
        <div className="glass-panel rounded-2xl p-8 shadow-2xl border border-white/5 relative text-left">
          <h2 className="text-xl font-semibold mb-6">Sign In to Dashboard</h2>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-start gap-3 animate-pulse">
              <Shield className="w-5 h-5 shrink-0 mt-0.5 text-emerald-400" />
              <span>{info}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Enterprise Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-secondary/40 border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all ${
                    errors.email ? 'border-destructive/50 focus:ring-destructive/30' : ''
                  }`}
                  {...register('email')}
                />
              </div>
              {errors.email && (
                <p className="text-destructive text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="password" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Security Password
                </label>
                <Link href="/forgot-password" className="text-xs text-primary hover:underline font-semibold">
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground">
                  <KeyRound className="w-4 h-4" />
                </span>
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-secondary/40 border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all ${
                    errors.password ? 'border-destructive/50 focus:ring-destructive/30' : ''
                  }`}
                  {...register('password')}
                />
              </div>
              {errors.password && (
                <p className="text-destructive text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md shadow-primary/20 flex items-center justify-center"
            >
              {submitting ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          {/* Sign up prompt */}
          <div className="mt-6 text-center text-xs text-muted-foreground">
            Don&apos;t have an employee account?{' '}
            <Link href="/signup" className="text-primary hover:underline font-semibold">
              Register here
            </Link>
          </div>

          {/* Quick simulation profiles (Only visible in simulated mode) */}
          {isSimulated && (
            <div className="mt-8 pt-6 border-t border-border">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-primary" />
                Quick Simulation Logins (Mock Mode)
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin@assetflow.com')}
                  className="py-2 px-3 rounded-lg bg-secondary/50 border border-border/60 hover:bg-primary/20 hover:border-primary/30 transition-all text-left flex flex-col cursor-pointer"
                >
                  <span className="font-semibold text-foreground">Sarah (Admin)</span>
                  <span className="text-[10px] text-muted-foreground">IT Policies</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('depthead@assetflow.com')}
                  className="py-2 px-3 rounded-lg bg-secondary/50 border border-border/60 hover:bg-primary/20 hover:border-primary/30 transition-all text-left flex flex-col cursor-pointer"
                >
                  <span className="font-semibold text-foreground">Michael (Dept Head)</span>
                  <span className="text-[10px] text-muted-foreground">Approve Reserves</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('assetmgr@assetflow.com')}
                  className="py-2 px-3 rounded-lg bg-secondary/50 border border-border/60 hover:bg-primary/20 hover:border-primary/30 transition-all text-left flex flex-col cursor-pointer"
                >
                  <span className="font-semibold text-foreground">Alex (Asset Mgr)</span>
                  <span className="text-[10px] text-muted-foreground">Maintenance Dispatch</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('employee@assetflow.com')}
                  className="py-2 px-3 rounded-lg bg-secondary/50 border border-border/60 hover:bg-primary/20 hover:border-primary/30 transition-all text-left flex flex-col cursor-pointer"
                >
                  <span className="font-semibold text-foreground">Emma (Employee)</span>
                  <span className="text-[10px] text-muted-foreground">Make Reservations</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
