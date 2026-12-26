'use client';

import { Capacitor } from '@capacitor/core';

export function isNativeApp() {
  return typeof window !== 'undefined' && Capacitor.isNativePlatform();
}

export function getPlatform() {
  if (typeof window === 'undefined') return 'web';
  return Capacitor.getPlatform();
}

/**
 * Capture or pick an image using native Capacitor Camera (or returns null on web).
 * Returns { file: File, dataUrl: string } suitable for FormData upload.
 */
export async function capturePhotoWithCamera(source = 'prompt') {
  if (!isNativeApp()) return null;

  const { Camera, CameraResultType, CameraSource } = await import('@capacitor/camera');

  const sourceMap = {
    camera: CameraSource.Camera,
    photos: CameraSource.Photos,
    prompt: CameraSource.Prompt,
  };

  const photo = await Camera.getPhoto({
    quality: 85,
    allowEditing: false,
    resultType: CameraResultType.DataUrl,
    source: sourceMap[source] || CameraSource.Prompt,
    width: 1600,
  });

  if (!photo?.dataUrl) return null;

  const response = await fetch(photo.dataUrl);
  const blob = await response.blob();
  const ext = photo.format || 'jpeg';
  const file = new File([blob], `camera-${Date.now()}.${ext}`, {
    type: blob.type || `image/${ext}`,
  });

  return { file, dataUrl: photo.dataUrl };
}

/**
 * Retrieve GPS coordinates via Capacitor Geolocation (native) or browser Geolocation API (web)
 * and reverse-geocode into street/city/state/postalCode for shipping forms.
 */
export async function getCurrentLocationAddress() {
  let latitude;
  let longitude;

  if (isNativeApp()) {
    const { Geolocation } = await import('@capacitor/geolocation');
    const perms = await Geolocation.requestPermissions();
    if (perms.location !== 'granted' && perms.coarseLocation !== 'granted') {
      throw new Error('Location permission was denied. Please enable GPS access in settings.');
    }
    const pos = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 12000,
    });
    latitude = pos.coords.latitude;
    longitude = pos.coords.longitude;
  } else if (typeof navigator !== 'undefined' && navigator.geolocation) {
    const pos = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 12000,
      });
    });
    latitude = pos.coords.latitude;
    longitude = pos.coords.longitude;
  } else {
    throw new Error('Geolocation is not supported on this device.');
  }

  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      latitude
    )}&lon=${encodeURIComponent(longitude)}`,
    { headers: { Accept: 'application/json' } }
  );

  if (!res.ok) {
    return { latitude, longitude };
  }

  const geo = await res.json();
  const addr = geo.address || {};
  const line1Parts = [addr.house_number, addr.road, addr.suburb || addr.neighbourhood].filter(
    Boolean
  );

  return {
    latitude,
    longitude,
    line1: line1Parts.join(', '),
    city: addr.city || addr.town || addr.village || addr.county || '',
    state: addr.state || '',
    postalCode: addr.postcode || '',
    country: addr.country || 'India',
  };
}

/**
 * Request push notification permission and attach listeners on native platforms.
 * Requires Firebase (`android/app/google-services.json`) on Android and APNs on iOS.
 * Disabled unless NEXT_PUBLIC_ENABLE_PUSH_NOTIFICATIONS="true" because calling
 * PushNotifications.register() on Android without google-services.json throws an
 * uncaught native IllegalStateException (Default FirebaseApp is not initialized)
 * that terminates the Android app process.
 */
export async function initPushNotifications({ onToken, onReceived, onAction } = {}) {
  if (!isNativeApp()) return () => {};
  if (process.env.NEXT_PUBLIC_ENABLE_PUSH_NOTIFICATIONS !== 'true') {
    return () => {};
  }

  try {
    const { PushNotifications } = await import('@capacitor/push-notifications');
    let perm = await PushNotifications.checkPermissions();
    if (perm.receive === 'prompt') {
      perm = await PushNotifications.requestPermissions();
    }
    if (perm.receive !== 'granted') {
      return () => {};
    }

    const listeners = [];
    listeners.push(
      await PushNotifications.addListener('registration', (token) => {
        if (token?.value && typeof window !== 'undefined') {
          localStorage.setItem('ma_push_token', token.value);
        }
        onToken?.(token.value);
      })
    );
    listeners.push(
      await PushNotifications.addListener('pushNotificationReceived', (notification) => {
        onReceived?.(notification);
      })
    );
    listeners.push(
      await PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
        onAction?.(action);
      })
    );

    await PushNotifications.register();

    return () => {
      listeners.forEach((l) => l.remove().catch(() => {}));
    };
  } catch {
    return () => {};
  }
}

/**
 * Request permission for native Local Notifications (Android/iOS tray alerts)
 * or Web Notification API on browser.
 */
export async function requestLocalNotificationPermission() {
  if (isNativeApp()) {
    try {
      const { LocalNotifications } = await import('@capacitor/local-notifications');
      const perm = await LocalNotifications.requestPermissions();
      return perm.display === 'granted';
    } catch {
      return false;
    }
  }
  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (window.Notification.permission === 'granted') return true;
    if (window.Notification.permission !== 'denied') {
      const res = await window.Notification.requestPermission();
      return res === 'granted';
    }
  }
  return false;
}

/**
 * Display a real OS notification on Android/iOS (via @capacitor/local-notifications)
 * or desktop/mobile browser Notification API when permitted.
 */
export async function triggerDeviceNotification({ title, body, route = '/shop', id } = {}) {
  if (!title) return;
  const notifId = Number(id) || Math.floor(Date.now() % 2000000000);

  if (isNativeApp()) {
    try {
      const { LocalNotifications } = await import('@capacitor/local-notifications');
      let perm = await LocalNotifications.checkPermissions();
      if (perm.display === 'prompt') {
        perm = await LocalNotifications.requestPermissions();
      }
      if (perm.display !== 'granted') return;

      await LocalNotifications.schedule({
        notifications: [
          {
            id: notifId,
            title,
            body: body || '',
            extra: { route },
            schedule: { at: new Date(Date.now() + 250) },
          },
        ],
      });
    } catch {
      // Ignore native scheduling errors
    }
    return;
  }

  if (
    typeof window !== 'undefined' &&
    'Notification' in window &&
    window.Notification.permission === 'granted'
  ) {
    try {
      const n = new window.Notification(title, {
        body: body || '',
        icon: '/mahyam-logo.png',
      });
      n.onclick = () => {
        window.focus();
        if (route && route.startsWith('/')) {
          window.location.href = route;
        }
      };
    } catch {
      // Ignore browser notification errors
    }
  }
}

/**
 * Listen for taps on native Local Notifications so tapping an order or offer alert
 * deep-links straight to the right page in Next.js.
 */
export async function initLocalNotificationTapListener(onTapRoute) {
  if (!isNativeApp()) return () => {};
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const handle = await LocalNotifications.addListener(
      'localNotificationActionPerformed',
      (action) => {
        const route = action?.notification?.extra?.route;
        if (typeof route === 'string' && route.startsWith('/')) {
          onTapRoute?.(route);
        }
      }
    );
    return () => handle.remove().catch(() => {});
  } catch {
    return () => {};
  }
}
