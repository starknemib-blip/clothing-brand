const fs = require('fs');
const path = require('path');

// Load .env.local / .env when running `npx cap sync` so CAPACITOR_SERVER_URL is picked up automatically
for (const envFile of ['.env.local', '.env']) {
  const fullPath = path.join(__dirname, envFile);
  if (fs.existsSync(fullPath)) {
    require('dotenv').config({ path: fullPath, override: false });
  }
}

const serverUrl = (process.env.CAPACITOR_SERVER_URL || '').trim();
const isLocalHttp = serverUrl.startsWith('http://');
let serverHost = '';
if (serverUrl) {
  try {
    serverHost = new URL(serverUrl).hostname;
  } catch {
    serverHost = '';
  }
}

/** @type {import('@capacitor/cli').CapacitorConfig} */
const config = {
  appId: 'com.nemiraj.myapp',
  appName: 'My App',
  webDir: 'capacitor-web',
  server: {
    androidScheme: 'https',
    iosScheme: 'https',
    ...(serverUrl
      ? {
          url: serverUrl,
          cleartext: isLocalHttp,
          errorPath: 'index.html',
        }
      : {}),
    allowNavigation: [
      ...(serverHost ? [serverHost] : []),
      'checkout.razorpay.com',
      'api.razorpay.com',
      '*.razorpay.com',
      'res.cloudinary.com',
      'images.unsplash.com',
    ],
  },
  android: {
    allowMixedContent: isLocalHttp,
    captureInput: true,
    webContentsDebuggingEnabled: process.env.NODE_ENV !== 'production',
  },
  ios: {
    contentInset: 'automatic',
    scrollEnabled: true,
    allowsLinkPreview: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1800,
      launchAutoHide: true,
      launchFadeOutDuration: 300,
      backgroundColor: '#ffffff',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#ffffff',
      overlaysWebView: false,
    },
    Keyboard: {
      resize: 'body',
      resizeOnFullScreen: true,
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
};

module.exports = config;
