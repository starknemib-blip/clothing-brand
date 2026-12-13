import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api/v1';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return Promise.reject({
      status: 0,
      code: 'OFFLINE',
      message: 'No internet connection. Please reconnect and try again.',
    });
  }

  const token = typeof window !== 'undefined' ? localStorage.getItem('ma_token') : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.code === 'OFFLINE') {
      return Promise.reject(error);
    }

    const isNetworkError = !error.response && error.message === 'Network Error';
    const message = isNetworkError
      ? 'Unable to reach the server. Please check your internet connection.'
      : error.response?.data?.message ||
        error.message ||
        'Something went wrong. Please try again.';

    return Promise.reject({
      status: error.response?.status || 0,
      code: error.response?.data?.code || (isNetworkError ? 'NETWORK_ERROR' : undefined),
      message,
      raw: error,
    });
  }
);

export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

export default api;
