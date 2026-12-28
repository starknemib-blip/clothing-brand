const fs = require('fs');
const path = require('path');

// Load .env.local / .env when running `npx cap sync` so CAPACITOR_SERVER_URL is picked up automatically
for (const envFile of ['.env.local', '.env']) {
  const fullPath = path.join(__dirname, envFile);
  if (fs.existsSync(fullPath)) {
    require('dotenv').config({ path: fullPath, override: false });
  }
}

const DEFAULT_SERVER_URL = 'https://clothing-brand-rho-nine.vercel.app';
const rawServerUrl = (process.env.CAPACITOR_SERVER_URL ?? DEFAULT_SERVER_URL).trim();
const serverUrl = rawServerUrl.toLowerCase() === 'local' ? '' : rawServerUrl;
const isLocalHttp = serverUrl.startsWith('http://');
let serverHost = '';
if (serverUrl) {
  try {
    serverHost = new URL(serverUrl).hostname;
  } catch {
    serverHost = '';
  }
}

// Keep capacitor-web/index.html fallback retry target synced with the active serverUrl
if (serverUrl) {
  const fallbackHtmlPath = path.join(__dirname, 'capacitor-web', 'index.html');
  if (fs.existsSync(fallbackHtmlPath)) {
    try {
      const currentHtml = fs.readFileSync(fallbackHtmlPath, 'utf8');
      const updatedHtml = currentHtml.replace(
        /<meta\s+name="mahyam-server-url"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="mahyam-server-url" content="${serverUrl}" />`
      );
      if (updatedHtml !== currentHtml) {
        fs.writeFileSync(fallbackHtmlPath, updatedHtml, 'utf8');
      }
    } catch {
      // Non-fatal: fallback HTML already has the default production URL
    }
  }
}

/** @type {import('@capacitor/cli').CapacitorConfig} */
const config = {
  appId: 'com.nemiraj.myapp',
  appName: 'MAHYAM',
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
      launchShowDuration: 1400,
      launchAutoHide: true,
      launchFadeOutDuration: 350,
      backgroundColor: '#ffffff',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: false,
      splashImmersive: false,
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
