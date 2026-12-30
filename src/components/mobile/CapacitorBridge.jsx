'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { WifiOff, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  getPlatform,
  initLocalNotificationTapListener,
  initPushNotifications,
  isNativeApp,
} from '@/lib/capacitor';

export default function CapacitorBridge() {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const pathnameRef = useRef(pathname);
  const lastBackPressRef = useRef(0);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    pathnameRef.current = pathname;
    if (isNativeApp() && pathname.startsWith('/admin')) {
      router.replace('/');
    }
  }, [pathname, router]);

  // Internet connectivity detection (prefer native Capacitor Network on mobile; browser events on web)
  useEffect(() => {
    let networkHandle = null;
    let mounted = true;
    let browserListenersAttached = false;

    const handleStatusChange = (connected) => {
      if (!mounted) return;
      setOffline((prev) => {
        if (prev && connected) {
          toast.success('Back online');
        } else if (!prev && !connected) {
          toast.error('You are offline. Some features require internet.');
        }
        return !connected;
      });
    };

    const onBrowserOnline = () => handleStatusChange(true);
    const onBrowserOffline = () => handleStatusChange(false);

    const attachBrowserListeners = () => {
      if (browserListenersAttached) return;
      browserListenersAttached = true;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setOffline(true);
      }
      window.addEventListener('online', onBrowserOnline);
      window.addEventListener('offline', onBrowserOffline);
    };

    if (isNativeApp()) {
      // On some Android OEM WebViews (e.g. MIUI/HyperOS), navigator.onLine falsely reports false.
      // Rely on native ConnectivityManager via @capacitor/network instead.
      import('@capacitor/network')
        .then(async ({ Network }) => {
          const status = await Network.getStatus();
          if (mounted) setOffline(!status.connected);
          networkHandle = await Network.addListener('networkStatusChange', (s) => {
            handleStatusChange(s.connected);
          });
        })
        .catch(() => {
          if (mounted) attachBrowserListeners();
        });
    } else {
      attachBrowserListeners();
    }

    return () => {
      mounted = false;
      if (browserListenersAttached) {
        window.removeEventListener('online', onBrowserOnline);
        window.removeEventListener('offline', onBrowserOffline);
      }
      networkHandle?.remove?.().catch(() => {});
    };
  }, []);

  // Native StatusBar, SplashScreen, Keyboard, Android Back Button, Deep Links, Push Notifications
  useEffect(() => {
    if (!isNativeApp()) return;

    const cleanups = [];
    const platform = getPlatform();
    document.documentElement.classList.add('capacitor-native', `capacitor-${platform}`);

    const nativeInsetsHandled =
      typeof navigator !== 'undefined' &&
      navigator.userAgent.includes('MahyamNativeInsets');

    if (platform === 'android') {
      document.documentElement.style.setProperty(
        '--app-safe-top',
        nativeInsetsHandled ? '0px' : 'max(env(safe-area-inset-top, 0px), 38px)'
      );
    }

    // Status bar styling
    import('@capacitor/status-bar')
      .then(async ({ StatusBar, Style }) => {
        await StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
        await StatusBar.setStyle({ style: Style.Light }).catch(() => {});
        await StatusBar.setBackgroundColor({ color: '#ffffff' }).catch(() => {});
      })
      .catch(() => {});

    // Hide splash screen smoothly once hydrated
    import('@capacitor/splash-screen')
      .then(({ SplashScreen }) => SplashScreen.hide({ fadeOutDuration: 250 }).catch(() => {}))
      .catch(() => {});

    // Android hardware back navigation & Deep linking
    import('@capacitor/app')
      .then(async ({ App }) => {
        const backListener = await App.addListener('backButton', ({ canGoBack }) => {
          const current = pathnameRef.current;
          if (canGoBack && current !== '/') {
            window.history.back();
            return;
          }
          if (current !== '/') {
            router.push('/');
            return;
          }
          const now = Date.now();
          if (now - lastBackPressRef.current < 2000) {
            App.exitApp();
          } else {
            lastBackPressRef.current = now;
            toast('Press back again to exit', { duration: 1800 });
          }
        });
        cleanups.push(() => backListener.remove().catch(() => {}));

        const urlListener = await App.addListener('appUrlOpen', ({ url }) => {
          if (!url) return;
          try {
            const parsed = new URL(url);
            const path = `${parsed.pathname || '/'}${parsed.search || ''}`;
            if (path && path.startsWith('/')) {
              router.push(path.startsWith('/admin') ? '/' : path);
            }
          } catch {
            // Handle custom scheme like myapp://product/slug
            const cleaned = url.replace(/^[a-zA-Z0-9+.-]+:\/\//, '/').replace(/^\/+/, '/');
            if (cleaned.startsWith('/')) {
              router.push(cleaned.startsWith('/admin') ? '/' : cleaned);
            }
          }
        });
        cleanups.push(() => urlListener.remove().catch(() => {}));
      })
      .catch(() => {});

    // Keyboard behavior: keep focused inputs visible above the soft keyboard
    import('@capacitor/keyboard')
      .then(async ({ Keyboard }) => {
        const showListener = await Keyboard.addListener('keyboardWillShow', () => {
          document.body.classList.add('keyboard-open');
          const active = document.activeElement;
          if (active && typeof active.scrollIntoView === 'function') {
            setTimeout(() => {
              active.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 120);
          }
        });
        const hideListener = await Keyboard.addListener('keyboardWillHide', () => {
          document.body.classList.remove('keyboard-open');
        });
        cleanups.push(() => showListener.remove().catch(() => {}));
        cleanups.push(() => hideListener.remove().catch(() => {}));
      })
      .catch(() => {});

    // Push notifications (gracefully no-ops if push credentials are not yet configured)
    initPushNotifications({
      onReceived: (notification) => {
        const title = notification?.title || 'MAHYAM';
        const body = notification?.body || '';
        toast(body ? `${title}: ${body}` : title, { duration: 4000 });
      },
      onAction: (action) => {
        const targetRoute = action?.notification?.data?.route;
        if (typeof targetRoute === 'string' && targetRoute.startsWith('/')) {
          router.push(targetRoute);
        }
      },
    }).then((dispose) => {
      if (dispose) cleanups.push(dispose);
    });

    initLocalNotificationTapListener((route) => {
      router.push(route);
    }).then((dispose) => {
      if (dispose) cleanups.push(dispose);
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [router]);

  if (!offline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-0 inset-x-0 z-[100] bg-black text-white px-4 py-2.5 text-xs flex items-center justify-between gap-3 shadow-lg"
      style={{ paddingTop: 'calc(env(safe-area-inset-top) + 10px)' }}
    >
      <span className="flex items-center gap-2 font-medium">
        <WifiOff className="w-4 h-4 text-[#E8E2D9] shrink-0" />
        No internet connection. Reconnect to browse &amp; place orders.
      </span>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-black text-[11px] uppercase font-semibold shrink-0"
      >
        <RefreshCw className="w-3 h-3" /> Retry
      </button>
    </div>
  );
}
