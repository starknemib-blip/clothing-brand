'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShieldCheck, Lock, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { isNativeApp } from '@/lib/capacitor';
import BrandLogo from '@/components/common/BrandLogo';

export default function AdminLoginPage() {
  const { isAuthenticated, isAdmin, login, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('from') || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const blockedInApp = isNativeApp();

  useEffect(() => {
    if (blockedInApp) {
      router.replace('/');
      return;
    }
    if (isAuthenticated && isAdmin) {
      router.replace(redirectTo);
    }
  }, [blockedInApp, isAuthenticated, isAdmin, redirectTo, router]);

  if (blockedInApp || (isAuthenticated && isAdmin)) {
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      if (user.role !== 'admin') {
        await logout();
        toast.error('Administrator privileges are required to access the Admin Console.');
        setLoading(false);
        return;
      }
      router.replace(redirectTo);
    } catch (err) {
      toast.error(err.message || 'Invalid administrator credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="min-h-screen bg-obsidian text-ivory flex flex-col justify-between px-4 py-10">
        <div className="max-w-md w-full mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-ivory/70 hover:text-champagne transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
          </Link>
        </div>

        <div className="max-w-md w-full mx-auto my-8 bg-ivory text-charcoal border border-champagne/40 shadow-luxury p-8 sm:p-10">
          <div className="text-center pb-6 mb-7 border-b border-stoneWarm">
            <div className="flex justify-center mb-3">
              <BrandLogo variant="dark" className="h-20" />
            </div>
            <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-luxury text-champagne font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Secure Admin Console
            </span>
            <h1 className="font-serif text-3xl text-obsidian mt-2">Administrator Sign In</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-[11px] uppercase tracking-editorial text-neutral-500 mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoFocus
                placeholder="admin@mahyam.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-luxury"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[11px] uppercase tracking-editorial text-neutral-500 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-luxury pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-obsidian"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-luxury w-full py-4 mt-2">
              <Lock className="w-3.5 h-3.5" />
              {loading ? 'Authenticating...' : 'Enter Admin Dashboard'}
            </button>
          </form>

          {/* Dev Quick-Fill Helper */}
          <div className="mt-7 pt-5 border-t border-stoneWarm text-xs text-neutral-600 space-y-2">
            <p className="text-[10px] uppercase tracking-editorial font-semibold text-champagne">
              Default Seeded Admin Account
            </p>
            <div className="bg-white border border-stoneWarm p-3 flex items-center justify-between gap-2">
              <div className="text-[11px] leading-relaxed">
                <p>
                  <strong>Email:</strong> admin@mahyam.com
                </p>
                <p>
                  <strong>Password:</strong> Admin@1234
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@mahyam.com');
                  setPassword('Admin@1234');
                }}
                className="px-3 py-1.5 bg-obsidian text-ivory text-[10px] uppercase tracking-editorial hover:bg-champagne hover:text-obsidian transition-colors shrink-0"
              >
                Auto-Fill
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-ivory/45">
          © {new Date().getFullYear()} MAHYAM Clothing Brand — Restricted Administrative Access
        </p>
      </div>
    </>
  );
}
