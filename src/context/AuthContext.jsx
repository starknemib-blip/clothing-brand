'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('ma_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      localStorage.removeItem('ma_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('ma_token', data.token);
    setUser(data.user);
    toast.success(`Welcome back, ${data.user.name.split(' ')[0]}`);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('ma_token', data.token);
    setUser(data.user);
    toast.success('Welcome to MAHYAM');
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore network errors on logout
    }
    localStorage.removeItem('ma_token');
    setUser(null);
    toast.success('Signed out');
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      toast.error('Please sign in to save items to your wishlist');
      return false;
    }
    try {
      const { data } = await api.post(`/auth/wishlist/${productId}`);
      setUser((prev) => (prev ? { ...prev, wishlist: data.wishlist } : prev));
      toast.success(data.message);
      return data.inWishlist;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  };

  const isInWishlist = useCallback(
    (productId) => {
      if (!user?.wishlist) return false;
      return user.wishlist.some((item) => String(item._id || item) === String(productId));
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshUser: fetchMe,
        setUser,
        toggleWishlist,
        isInWishlist,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
