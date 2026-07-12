'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/features/auth/AuthContext';
import { Shield, ShieldAlert, Mail, KeyRound, User, Briefcase } from 'lucide-react';
import Link from 'next/link';

const signupSchema = z.object({
  name: z.string().min(3, { message: 'Full name must be at least 3 characters' }),
  email: z.string().email({ message: 'Please enter a valid enterprise email address' }),
  department: z.string().min(2, { message: 'Department must be at least 2 characters' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
});

type SignupSchemaType = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const { signUp } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupSchemaType>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: '',
      email: '',
      department: 'Marketing',
      password: '',
    },
  });

  const onSubmit = async (data: SignupSchemaType) => {
    setError(null);
    setSubmitting(true);
    try {
      await signUp(data.email, data.name, data.department, data.password);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please verify inputs.');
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
            Register Employee Security Account
          </p>
        </div>

        {/* Card */}
        <div className="glass-panel rounded-2xl p-8 shadow-2xl border border-white/5 relative text-left">
          <h2 className="text-xl font-semibold mb-6">Create Employee Account</h2>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Full Name */}
            <div>
              <label htmlFor="name" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Full Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground">
                  <User className="w-4 h-4" />
                </span>
                <input
                  id="name"
                  type="text"
                  placeholder="Emma Davis"
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-secondary/40 border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all ${
                    errors.name ? 'border-destructive/50' : ''
                  }`}
                  {...register('name')}
                />
              </div>
              {errors.name && (
                <p className="text-destructive text-xs mt-1">{errors.name.message}</p>
              )}
            </div>

            {/* Email */}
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

            {/* Department */}
            <div>
              <label htmlFor="department" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Assigned Department
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground">
                  <Briefcase className="w-4 h-4" />
                </span>
                <input
                  id="department"
                  type="text"
                  placeholder="Marketing & Design"
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-secondary/40 border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all ${
                    errors.department ? 'border-destructive/50' : ''
                  }`}
                  {...register('department')}
                />
              </div>
              {errors.department && (
                <p className="text-destructive text-xs mt-1">{errors.department.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Choose Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground">
                  <KeyRound className="w-4 h-4" />
                </span>
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-secondary/40 border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all ${
                    errors.password ? 'border-destructive/50' : ''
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
              {submitting ? 'Registering...' : 'Register Account'}
            </button>
          </form>

          {/* Login prompt */}
          <div className="mt-6 text-center text-xs text-muted-foreground">
            Already registered?{' '}
            <Link href="/login" className="text-primary hover:underline font-semibold">
              Sign in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
