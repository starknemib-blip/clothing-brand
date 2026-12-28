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

function formatLocationError(err) {
  const raw = String(err?.message || err || '').toLowerCase();
  if (raw.includes('denied') || raw.includes('permission') || err?.code === 1) {
    return new Error(
      'Location permission was denied. Please allow Location access for MAHYAM in your phone settings.'
    );
  }
  if (
    raw.includes('disabled') ||
    raw.includes('not enabled') ||
    raw.includes('unavailable') ||
    raw.includes('location services') ||
    err?.code === 2
  ) {
    return new Error(
      'Location / GPS is turned off. Please enable Location in your phone settings and try again.'
    );
  }
  if (raw.includes('timeout') || raw.includes('timed out') || err?.code === 3) {
    return new Error(
      'Could not get a GPS lock in time. Please move near a window or turn on Wi-Fi/GPS and try again.'
    );
  }
  return new Error(err?.message || 'Unable to detect your current location right now.');
}

/**
 * Retrieve raw GPS coordinates via Capacitor Geolocation (native) or browser Geolocation API (web).
 * Automatically falls back from high-accuracy GPS to fast network/Wi-Fi location when indoors.
 */
export async function getCurrentCoordinates() {
  if (isNativeApp()) {
    try {
      const { Geolocation } = await import('@capacitor/geolocation');
      let perms = await Geolocation.checkPermissions();
      if (perms.location !== 'granted' && perms.coarseLocation !== 'granted') {
        perms = await Geolocation.requestPermissions();
      }
      if (perms.location !== 'granted' && perms.coarseLocation !== 'granted') {
        throw formatLocationError({ message: 'permission denied' });
      }

      let pos;
      try {
        pos = await Geolocation.getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 9000,
          maximumAge: 60000,
        });
      } catch (highAccErr) {
        const msg = String(highAccErr?.message || '').toLowerCase();
        if (msg.includes('denied') || msg.includes('disabled') || msg.includes('not enabled')) {
          throw highAccErr;
        }
        // Fallback to fast network/Wi-Fi location indoors
        pos = await Geolocation.getCurrentPosition({
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 300000,
        });
      }

      return {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      };
    } catch (err) {
      throw formatLocationError(err);
    }
  }

  if (typeof navigator !== 'undefined' && navigator.geolocation) {
    const getPos = (options) =>
      new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, options);
      });

    try {
      let pos;
      try {
        pos = await getPos({
          enableHighAccuracy: true,
          timeout: 9000,
          maximumAge: 60000,
        });
      } catch (highAccErr) {
        if (highAccErr?.code === 1) throw highAccErr;
        pos = await getPos({
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 300000,
        });
      }
      return {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      };
    } catch (err) {
      throw formatLocationError(err);
    }
  }

  throw new Error('Location is not supported on this device.');
}

/**
 * Calculate Haversine distance (in km) between two GPS points.
 */
export function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  if (
    !Number.isFinite(lat1) ||
    !Number.isFinite(lng1) ||
    !Number.isFinite(lat2) ||
    !Number.isFinite(lng2)
  ) {
    return null;
  }
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Retrieve GPS coordinates and reverse-geocode into street/city/state/postalCode
 * via our server-side /api/v1/location/reverse endpoint (with BigDataCloud fallback).
 */
export async function getCurrentLocationAddress() {
  const { latitude, longitude, accuracy } = await getCurrentCoordinates();

  // Primary: server-side reverse geocoder (reliable on Android/iOS WebViews with compliant headers)
  try {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || '/api/v1';
    const res = await fetch(
      `${apiBase}/location/reverse?lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(
        longitude
      )}`,
      { headers: { Accept: 'application/json' }, cache: 'no-store' }
    );
    if (res.ok) {
      const data = await res.json();
      if (data?.address && (data.address.line1 || data.address.city || data.address.postalCode)) {
        return { ...data.address, latitude, longitude, accuracy };
      }
    }
  } catch {
    // Fall through to client fallback
  }

  // Fallback: BigDataCloud direct free reverse geocoder (CORS-friendly)
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
        latitude
      )}&longitude=${encodeURIComponent(longitude)}&localityLanguage=en`,
      { headers: { Accept: 'application/json' }, cache: 'no-store' }
    );
    if (res.ok) {
      const data = await res.json();
      const city = data.city || data.locality || '';
      const line1 = data.locality && data.locality !== city ? data.locality : city;
      const state = data.principalSubdivision || '';
      const postalCode = data.postcode || '';
      const country = data.countryName || 'India';
      const displayName = [line1, city, state, postalCode].filter(Boolean).join(', ');
      if (line1 || city || state) {
        return {
          latitude,
          longitude,
          accuracy,
          line1,
          line2: '',
          city,
          state,
          postalCode,
          country,
          displayName,
        };
      }
    }
  } catch {
    // Handled below
  }

  throw new Error(
    'GPS located your position, but could not fetch the street address. Please enter your address manually.'
  );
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
