'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/features/auth/AuthContext';
import { Shield, ShieldAlert, CheckCircle2, Mail, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const resetSchema = z.object({
  email: z.string().email({ message: 'Please enter your registered enterprise email address' }),
});

type ResetSchemaType = z.infer<typeof resetSchema>;

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetSchemaType>({
    resolver: zodResolver(resetSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: ResetSchemaType) => {
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      await resetPassword(data.email);
      setSuccess('Reset credentials link dispatched. Check your email inbox to update your password.');
    } catch (err: any) {
      setError(err.message || 'Failed to dispatch reset email. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-radial from-slate-900 via-background to-black">
      {/* Background design */}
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
            Recover Portal Account Credentials
          </p>
        </div>

        {/* Card */}
        <div className="glass-panel rounded-2xl p-8 shadow-2xl border border-white/5 relative text-left">
          <h2 className="text-xl font-semibold mb-6">Reset Security Password</h2>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 text-sm flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {!success ? (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Account Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    id="email"
                    type="email"
                    placeholder="emma@company.com"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-secondary/40 border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all ${
                      errors.email ? 'border-destructive/50' : ''
                    }`}
                    {...register('email')}
                  />
                </div>
                {errors.email && (
                  <p className="text-destructive text-xs mt-1">{errors.email.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md shadow-primary/20 flex items-center justify-center"
              >
                {submitting ? 'Sending Request...' : 'Dispatch Reset Email'}
              </button>
            </form>
          ) : (
            <div className="text-center py-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 py-2 px-4 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:opacity-90 transition-all cursor-pointer"
              >
                Return to Login Page
              </Link>
            </div>
          )}

          {/* Return link */}
          {!success && (
            <div className="mt-6 text-center">
              <Link href="/login" className="text-xs text-muted-foreground hover:text-foreground font-semibold inline-flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Login</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
