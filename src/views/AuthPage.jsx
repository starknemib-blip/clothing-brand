'use client';

import { useState } from 'react';
import { useLocation, useNavigate } from '@/lib/router';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import SEO from '../components/common/SEO';
import PageTitle from '../components/common/PageTitle';

export default function AuthPage() {
  const [mode, setMode] = useState('login'); // login | register | forgot | reset
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    resetToken: '',
  });
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/account';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        const user = await login(form.email, form.password);
        navigate(user.role === 'admin' && redirectTo === '/account' ? '/admin' : redirectTo, {
          replace: true,
        });
      } else if (mode === 'register') {
        await register({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
        });
        navigate(redirectTo, { replace: true });
      } else if (mode === 'forgot') {
        const { data } = await api.post('/auth/forgot-password', { email: form.email });
        toast.success(data.message);
        if (data.devResetToken) {
          setForm((f) => ({ ...f, resetToken: data.devResetToken }));
          toast('Reset token pre-filled below', { icon: '🔑' });
        }
        setMode('reset');
      } else if (mode === 'reset') {
        const { data } = await api.post('/auth/reset-password', {
          token: form.resetToken,
          password: form.password,
        });
        toast.success(data.message);
        setMode('login');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="My Account — Login" />
      <PageTitle title="My Account" breadcrumb="Login" />

      <section className="py-16 bg-white">
        <div className="container-xton grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Login / Register Form */}
          <div className="lg:col-span-6 border border-[#eeeeee] p-8">
            <h2 className="font-heading text-2xl font-bold text-black mb-6">
              {mode === 'login' && 'Login'}
              {mode === 'register' && 'Create an Account'}
              {mode === 'forgot' && 'Forgot Password'}
              {mode === 'reset' && 'Reset Password'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input-xton"
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number (+91)"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="input-xton"
                  />
                </>
              )}

              {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-xton"
                />
              )}

              {mode === 'reset' && (
                <input
                  type="text"
                  required
                  placeholder="Reset Token *"
                  value={form.resetToken}
                  onChange={(e) => setForm({ ...form, resetToken: e.target.value })}
                  className="input-xton"
                />
              )}

              {(mode === 'login' || mode === 'register' || mode === 'reset') && (
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder={mode === 'reset' ? 'New Password (min 6 chars)' : 'Password *'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input-xton"
                />
              )}

              <button type="submit" disabled={loading} className="default-btn w-full py-3.5">
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Login'
                  : mode === 'register'
                  ? 'Signup'
                  : mode === 'forgot'
                  ? 'Send Reset Token'
                  : 'Update Password'}
              </button>

              {mode === 'login' && (
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-sm text-[#777777] hover:text-[#f53f85] underline"
                  >
                    Lost your password?
                  </button>
                </div>
              )}
            </form>

            {mode === 'login' && (
              <div className="mt-6 pt-5 border-t border-[#eeeeee] text-xs space-y-2">
                <p className="font-bold uppercase text-[#f53f85] m-0">Quick Demo Accounts</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        email: 'ananya@mahyam.com',
                        password: 'Customer@1234',
                      }))
                    }
                    className="px-3 py-1.5 bg-[#f5f5f5] hover:bg-[#f53f85] hover:text-white text-black font-semibold transition-colors"
                  >
                    Fill Customer
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        email: 'admin@mahyam.com',
                        password: 'Admin@1234',
                      }))
                    }
                    className="px-3 py-1.5 bg-[#f5f5f5] hover:bg-[#f53f85] hover:text-white text-black font-semibold transition-colors"
                  >
                    Fill Admin
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Xton New Customer Info Column */}
          <div className="lg:col-span-6 bg-[#f8f8f8] border border-[#eeeeee] p-8 sm:p-10">
            <h2 className="font-heading text-2xl font-bold text-black mb-3">
              {mode === 'register' ? 'Already Have an Account?' : 'New Customer'}
            </h2>
            <p className="text-[15px] text-[#777777] leading-relaxed mb-6">
              {mode === 'register'
                ? 'Sign in with your registered email and password to view your wishlist, saved addresses, and order history.'
                : 'Sign up for a free account at MAHYAM. Registration is quick and easy — track your orders, save delivery addresses, and enjoy exclusive member coupons.'}
            </p>
            <button
              type="button"
              onClick={() => setMode(mode === 'register' ? 'login' : 'register')}
              className="optional-btn"
            >
              {mode === 'register' ? 'Back to Login' : 'Create An Account'}
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
