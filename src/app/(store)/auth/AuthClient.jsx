'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import BrandLogo from '@/components/common/BrandLogo';

export default function AuthPage() {
  const [mode, setMode] = useState('login'); // login | register | forgot | reset
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    resetToken: '',
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { isAuthenticated, loading: authLoading, login, register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawFrom = searchParams.get('from') || '/account';
  const redirectTo = rawFrom.startsWith('/admin') ? '/account' : rawFrom;

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [authLoading, isAuthenticated, redirectTo, router]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
    setShowPassword(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      if (mode === 'login') {
        await login(form.email.trim(), form.password);
        router.replace(redirectTo);
      } else if (mode === 'register') {
        await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone.trim(),
        });
        router.replace(redirectTo);
      } else if (mode === 'forgot') {
        const { data } = await api.post('/auth/forgot-password', {
          email: form.email.trim(),
        });
        toast.success(data.message || 'Password reset instructions sent.');
        if (data.devResetToken) {
          setForm((f) => ({ ...f, resetToken: data.devResetToken }));
        }
        setMode('reset');
      } else if (mode === 'reset') {
        const { data } = await api.post('/auth/reset-password', {
          token: form.resetToken.trim(),
          password: form.password,
        });
        toast.success(data.message || 'Password updated. Please sign in.');
        setForm((f) => ({ ...f, password: '', resetToken: '' }));
        setMode('login');
      }
    } catch (err) {
      const msg = err?.message || 'Something went wrong. Please try again.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || isAuthenticated) {
    return (
      <section className="min-h-[65vh] flex items-center justify-center bg-[#fafafa] px-4 py-12">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#f53f85] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-medium text-[#777777] m-0">Signing you in...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-[calc(100vh-140px)] bg-[#fafafa] py-8 sm:py-14 px-4 flex flex-col items-center justify-center">
      <div className="w-full max-w-[440px]">
        {/* Main Auth Card */}
        <div className="bg-white border border-[#eeeeee] rounded-2xl shadow-[0_10px_35px_rgba(0,0,0,0.05)] p-6 sm:p-8">
          {/* Brand Header */}
          <div className="text-center mb-6">
            <div className="flex justify-center mb-3">
              <BrandLogo variant="dark" className="h-14 sm:h-16" />
            </div>
            <h1 className="font-heading text-2xl font-bold text-black m-0">
              {mode === 'login' && 'Welcome Back'}
              {mode === 'register' && 'Create Your Account'}
              {mode === 'forgot' && 'Reset Password'}
              {mode === 'reset' && 'Set New Password'}
            </h1>
            <p className="text-sm text-[#777777] mt-1.5 mb-0">
              {mode === 'login' && 'Sign in to track orders, save favorites & checkout faster.'}
              {mode === 'register' && 'Join MAHYAM for easy ordering and exclusive member offers.'}
              {mode === 'forgot' && 'Enter your email and we will help you reset your password.'}
              {mode === 'reset' && 'Enter your reset code and choose a new password.'}
            </p>
          </div>

          {/* Simple 2-Tab Switcher for Sign In / Create Account */}
          {(mode === 'login' || mode === 'register') && (
            <div className="grid grid-cols-2 bg-[#f4f4f5] p-1 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`py-2.5 text-sm font-semibold rounded-lg transition-all ${
                  mode === 'login'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-[#666666] hover:text-black'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`py-2.5 text-sm font-semibold rounded-lg transition-all ${
                  mode === 'register'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-[#666666] hover:text-black'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {/* Inline Error Banner */}
          {errorMsg && (
            <div
              role="alert"
              className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
            >
              {errorMsg}
            </div>
          )}

          {/* Auth Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-semibold text-[#333333] mb-1.5"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-name"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full h-12 rounded-xl border border-[#e5e5e5] bg-[#fafafa] pl-10 pr-4 text-sm text-black placeholder:text-[#999999] focus:border-[#f53f85] focus:bg-white focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-phone"
                    className="block text-xs font-semibold text-[#333333] mb-1.5"
                  >
                    Phone Number <span className="text-[#999999] font-normal">(optional)</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full h-12 rounded-xl border border-[#e5e5e5] bg-[#fafafa] pl-10 pr-4 text-sm text-black placeholder:text-[#999999] focus:border-[#f53f85] focus:bg-white focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              </>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-[#333333] mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-email"
                    type="email"
                    inputMode="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full h-12 rounded-xl border border-[#e5e5e5] bg-[#fafafa] pl-10 pr-4 text-sm text-black placeholder:text-[#999999] focus:border-[#f53f85] focus:bg-white focus:outline-none transition-colors"
                  />
                </div>
              </div>
            )}

            {mode === 'reset' && (
              <div>
                <label
                  htmlFor="auth-token"
                  className="block text-xs font-semibold text-[#333333] mb-1.5"
                >
                  Reset Code
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-token"
                    type="text"
                    required
                    placeholder="Paste reset code"
                    value={form.resetToken}
                    onChange={(e) => setForm({ ...form, resetToken: e.target.value })}
                    className="w-full h-12 rounded-xl border border-[#e5e5e5] bg-[#fafafa] pl-10 pr-4 text-sm text-black placeholder:text-[#999999] focus:border-[#f53f85] focus:bg-white focus:outline-none transition-colors"
                  />
                </div>
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'reset') && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-semibold text-[#333333]"
                  >
                    {mode === 'reset' ? 'New Password' : 'Password'}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-semibold text-[#f53f85] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    placeholder={
                      mode === 'login' ? 'Enter your password' : 'Minimum 6 characters'
                    }
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full h-12 rounded-xl border border-[#e5e5e5] bg-[#fafafa] pl-10 pr-11 text-sm text-black placeholder:text-[#999999] focus:border-[#f53f85] focus:bg-white focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#888888] hover:text-black transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#f53f85] hover:bg-black text-white font-semibold text-sm tracking-wide flex items-center justify-center gap-2 transition-colors disabled:opacity-60 disabled:cursor-wait mt-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Please wait...
                </>
              ) : (
                <>
                  {mode === 'login' && 'Sign In'}
                  {mode === 'register' && 'Create Account'}
                  {mode === 'forgot' && 'Continue'}
                  {mode === 'reset' && 'Update Password'}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {(mode === 'forgot' || mode === 'reset') && (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="w-full py-2.5 text-sm font-semibold text-[#555555] hover:text-black inline-flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Sign In
              </button>
            )}
          </form>

          {/* Subtle Trust Footer */}
          <div className="mt-6 pt-5 border-t border-[#f0f0f0] flex items-center justify-center gap-2 text-xs text-[#888888]">
            <ShieldCheck className="w-4 h-4 text-[#f53f85] shrink-0" />
            <span>Safe &amp; encrypted MAHYAM customer login</span>
          </div>
        </div>

        {/* Continue Browsing Link */}
        <div className="text-center mt-5">
          <Link
            href="/shop"
            className="text-sm font-semibold text-[#555555] hover:text-[#f53f85] transition-colors"
          >
            Continue browsing without signing in →
          </Link>
        </div>
      </div>
    </section>
  );
}
