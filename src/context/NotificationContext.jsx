'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { getRealtimeSocket } from '@/lib/socket';
import {
  isNativeApp,
  requestLocalNotificationPermission,
  triggerDeviceNotification,
} from '@/lib/capacitor';

const NotificationContext = createContext(null);
const SEEN_STORAGE_KEY = 'ma_seen_notif_ids';
const GUEST_READ_KEY = 'ma_guest_read_notif_ids';
const ONBOARDING_SHOWN_KEY = 'ma_onboarding_notified_v1';

function loadSet(key) {
  try {
    const raw = localStorage.getItem(key);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function saveSet(key, set) {
  try {
    localStorage.setItem(key, JSON.stringify(Array.from(set).slice(-80)));
  } catch {}
}

export function NotificationProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const initializedRef = useRef(false);

  const announceIncoming = useCallback((notif) => {
    if (!notif?._id) return;
    const seen = loadSet(SEEN_STORAGE_KEY);
    if (seen.has(notif._id)) return;
    seen.add(notif._id);
    saveSet(SEEN_STORAGE_KEY, seen);

    const icon = notif.type === 'order' ? '🚚' : notif.type === 'offer' ? '🏷️' : '✨';
    toast(`${icon} ${notif.title}`, { duration: 4200 });
    triggerDeviceNotification({
      title: notif.title,
      body: notif.body,
      route: notif.route || '/shop',
    });
  }, []);

  const refreshNotifications = useCallback(
    async ({ silent = false } = {}) => {
      try {
        const { data } = await api.get('/notifications');
        const guestRead = loadSet(GUEST_READ_KEY);
        const list = (data.notifications || []).map((n) => ({
          ...n,
          isRead: n.isRead || guestRead.has(n._id),
        }));

        if (initializedRef.current && !silent) {
          const seen = loadSet(SEEN_STORAGE_KEY);
          const fresh = list.filter((n) => !seen.has(n._id));
          if (fresh.length > 0) {
            announceIncoming(fresh[0]);
            fresh.forEach((f) => seen.add(f._id));
            saveSet(SEEN_STORAGE_KEY, seen);
          }
        } else {
          // On very first visit, mark existing seed IDs seen and fire a single friendly onboarding alert
          const seen = loadSet(SEEN_STORAGE_KEY);
          list.forEach((n) => seen.add(n._id));
          saveSet(SEEN_STORAGE_KEY, seen);
          initializedRef.current = true;

          if (typeof window !== 'undefined' && !localStorage.getItem(ONBOARDING_SHOWN_KEY)) {
            localStorage.setItem(ONBOARDING_SHOWN_KEY, '1');
            const onboarding = list.find((n) => n.type === 'onboarding') || list[0];
            if (onboarding && isNativeApp()) {
              triggerDeviceNotification({
                title: onboarding.title,
                body: onboarding.body,
                route: onboarding.route || '/shop',
              });
            }
          }
        }

        setNotifications(list);
      } catch {
        // Ignore offline/transient fetch issues
      }
    },
    [announceIncoming]
  );

  // Initial fetch & user change sync
  useEffect(() => {
    refreshNotifications({ silent: true });
  }, [user?._id, refreshNotifications]);

  // Socket.IO realtime listener + resilient polling fallback
  useEffect(() => {
    const socket = getRealtimeSocket();

    const onConnect = () => {
      setSocketConnected(true);
      if (user?._id) {
        socket.emit('join:user', user._id);
      }
    };
    const onDisconnect = () => setSocketConnected(false);
    const onNewNotif = (notif) => {
      setNotifications((prev) => {
        if (prev.some((p) => p._id === notif._id)) return prev;
        return [notif, ...prev].slice(0, 35);
      });
      announceIncoming(notif);
    };

    if (socket) {
      if (socket.connected) onConnect();
      socket.on('connect', onConnect);
      socket.on('disconnect', onDisconnect);
      socket.on('notification:new', onNewNotif);
    }

    const pollTimer = setInterval(() => {
      if (!socket || !socket.connected) {
        refreshNotifications({ silent: false });
      }
    }, 20000);

    return () => {
      clearInterval(pollTimer);
      if (socket) {
        socket.off('connect', onConnect);
        socket.off('disconnect', onDisconnect);
        socket.off('notification:new', onNewNotif);
      }
    };
  }, [user?._id, announceIncoming, refreshNotifications]);

  const markAsRead = async (id) => {
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    const guestRead = loadSet(GUEST_READ_KEY);
    guestRead.add(id);
    saveSet(GUEST_READ_KEY, guestRead);

    if (isAuthenticated) {
      await api.post('/notifications/read', { id }).catch(() => {});
    }
  };

  const markAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    const guestRead = loadSet(GUEST_READ_KEY);
    notifications.forEach((n) => guestRead.add(n._id));
    saveSet(GUEST_READ_KEY, guestRead);

    if (isAuthenticated) {
      await api.post('/notifications/read', {}).catch(() => {});
    }
  };

  const enableMobileAlerts = async () => {
    const granted = await requestLocalNotificationPermission();
    setPermissionGranted(granted);
    if (granted) {
      toast.success('Mobile alerts enabled! You will receive live order & offer updates.');
      triggerDeviceNotification({
        title: 'MAHYAM Alerts Active',
        body: 'You will now receive real-time order location updates and exclusive offers.',
        route: '/shop',
      });
    } else {
      toast('Notifications are blocked in your device or browser settings.');
    }
    return granted;
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        drawerOpen,
        setDrawerOpen,
        socketConnected,
        permissionGranted,
        refreshNotifications,
        markAsRead,
        markAllRead,
        enableMobileAlerts,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used inside NotificationProvider');
  return ctx;
}
