# My App (`com.nemiraj.myapp`) — Next.js + Capacitor Mobile App Guide

This guide documents how the existing full-stack **Next.js 15 App Router** application is packaged as a native **Android** and **iOS** mobile application using **Capacitor.js**, while reusing 100% of the existing UI, components, API routes, MongoDB server layer, and Razorpay checkout flow.

---

## 1. Architecture: Why Hosted Next.js Backend Instead of `output: 'export'`

The existing Next.js project uses features incompatible with static export (`output: 'export'`):
- **37 App Router API Route Handlers** (`src/app/api/v1/**`) for authentication, catalog, cart/coupons, orders, Razorpay checkout/verification, admin console, and file uploads.
- **Dynamic Server-Rendered Routes** (`/product/[slug]` with server-side `generateMetadata`, `/order-success/[id]`, and `/uploads/[filename]`).
- **Server-only Mongoose, JWT, Razorpay, and Cloudinary integrations** (`src/server/**`).

To preserve every feature without breaking SSR or APIs:
- `capacitor.config.js` configures **App Name** `My App` and **App ID** `com.nemiraj.myapp`.
- In production (and local testing), Capacitor loads the live hosted Next.js URL from the `CAPACITOR_SERVER_URL` environment variable (`server.url`), keeping the website and mobile apps permanently synchronized.
- `capacitor-web/index.html` acts as the bundled `webDir` and `server.errorPath` offline/retry fallback shell whenever the device starts without connectivity.

---

## 2. Environment Configuration

Copy `.env.example` to `.env.local` and set your values (never commit secrets):

```env
NEXT_PUBLIC_API_URL=/api/v1

# Production hosted Next.js URL (HTTPS required for Play Store / App Store)
CAPACITOR_SERVER_URL=https://your-production-domain.com

# Local Android Emulator dev alternative:
# CAPACITOR_SERVER_URL=http://10.0.2.2:5173
```

---

## 3. Native Mobile Features Included

| Feature | Plugin / Implementation | Where Used |
| --- | --- | --- |
| **Splash Screen** | `@capacitor/splash-screen` + `capacitor.config.js` | Auto-shown on launch, smoothly hidden in `CapacitorBridge.jsx` |
| **App Icons & Splash Assets** | `@capacitor/assets` (`npm run cap:assets`) | Generated into `android/app/src/main/res/**` & `ios/App/App/Assets.xcassets/**` |
| **Status Bar Styling** | `@capacitor/status-bar` | Light background (`#ffffff`) with dark icons matching the header |
| **Android Back Navigation** | `@capacitor/app` | Navigates WebView history back; double-press back on `/` exits cleanly |
| **Deep Linking** | `@capacitor/app` + `AndroidManifest.xml` + `Info.plist` | Supports `myapp://product/<slug>`, `myapp://shop`, `myapp://account`, etc. |
| **Internet Connectivity** | `@capacitor/network` + browser fallback + `src/api/client.js` | Live offline banner, retry button, reconnect toast, offline API guard |
| **Keyboard Handling** | `@capacitor/keyboard` + `globals.css` | Auto-scrolls focused inputs into view and hides bottom tab bar while typing |
| **GPS / Location** | `@capacitor/geolocation` (`src/lib/capacitor.js`) | **Use GPS Location** button on Checkout shipping form |
| **Camera & File Uploads** | `@capacitor/camera` + native `<input type="file">` | **Camera** + **Upload Images** controls in Admin Products |
| **Push Notifications** | `@capacitor/push-notifications` | Registered in `CapacitorBridge.jsx` (requires `google-services.json` on Android & APNs capability on iOS) |
| **Mobile UI Polish** | `MobileBottomNav.jsx`, `viewport` export, safe-area CSS | Thumb-friendly bottom tab bar, zero horizontal overflow, iOS safe areas |

---

## 4. Android Build Instructions (APK & AAB)

### Prerequisites
- Node.js 20+ (22 recommended)
- Java 21 (JDK 21)
- Android Studio (with Android SDK Platform 37 / Build-Tools installed)

### Development & Sync Commands
```bash
npm install
npm run build
npx cap sync android
npx cap open android
```

### Generate a Release Signing Keystore (One-Time)
Run this locally and store the `.jks` file in a secure password manager — **never commit it to Git**:

```bash
keytool -genkey -v \
  -keystore myapp-release.jks \
  -alias myapp-key \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

### Build Signed Release APK & AAB Locally
Set the signing environment variables (PowerShell example):

```powershell
$env:CAPACITOR_SERVER_URL = "https://your-production-domain.com"
$env:ANDROID_KEYSTORE_PATH = "C:\secure\myapp-release.jks"
$env:ANDROID_KEYSTORE_PASSWORD = "your_keystore_password"
$env:ANDROID_KEY_ALIAS = "myapp-key"
$env:ANDROID_KEY_PASSWORD = "your_key_password"
$env:ANDROID_VERSION_CODE = "1"
$env:ANDROID_VERSION_NAME = "1.0.0"

npm run build
npx cap sync android
cd android
.\gradlew.bat assembleRelease   # Outputs: android/app/build/outputs/apk/release/app-release.apk
.\gradlew.bat bundleRelease     # Outputs: android/app/build/outputs/bundle/release/app-release.aab
```

---

## 5. Google Play Store Publishing Guide

1. **Google Play Console Account**: Register at [play.google.com/console](https://play.google.com/console) and create a new app named **My App** (`com.nemiraj.myapp`).
2. **Play App Signing**: Enroll in Google Play App Signing (recommended) and upload your signed **AAB** (`app-release.aab` — Google Play requires AAB, not APK, for new apps).
3. **Store Listing Assets**:
   - App icon: `512x512` PNG (`assets/icon-only.png`)
   - Feature graphic: `1024x500` PNG
   - Phone screenshots (minimum 2, 16:9 or 9:16)
4. **App Content & Compliance**:
   - Privacy Policy URL (required because the app uses Camera, Location, and Authentication).
   - Data Safety form (declare account info, shipping address, payment via Razorpay, optional location/photos).
   - Target audience & Content Rating questionnaire.
5. **Release Rollout**:
   - Upload `app-release.aab` to **Internal testing** → test on real Android devices (login, Razorpay checkout, back button, offline mode).
   - Promote to **Closed testing** (if required for new personal accounts) → **Production**.

---

## 6. iOS Build & Apple App Store Guide

### Requirements
- macOS machine with **Xcode 16+** installed
- **Apple Developer Program** membership (\$99/year)
- CocoaPods / Swift Package Manager (Capacitor 9 uses Swift Package Manager automatically via `ios/App/CapApp-SPM/Package.swift`)

### Commands (on macOS)
```bash
export CAPACITOR_SERVER_URL="https://your-production-domain.com"
npm install
npm run build
npx cap sync ios
npx cap open ios
```

*(Note: `npx cap add ios` has already been run to generate the `ios/` project; run `npx cap add ios` only if regenerating from scratch.)*

### Building & Publishing in Xcode
1. Open `ios/App/App.xcworkspace` (or `ios/App/App.xcodeproj`) via `npx cap open ios`.
2. Select the **App** target → **Signing & Capabilities**:
   - Select your **Apple Developer Team**.
   - Verify **Bundle Identifier** is `com.nemiraj.myapp`.
   - Click **+ Capability** → add **Push Notifications** and **Associated Domains** (if enabling Universal Links, e.g., `applinks:your-production-domain.com`).
3. Verify `ios/App/App/Info.plist` contains the preconfigured privacy descriptions (`NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription`, `NSLocationWhenInUseUsageDescription`) and `myapp` URL scheme.
4. Select **Any iOS Device (arm64)** → menu **Product → Archive**.
5. In the **Organizer** window, click **Distribute App → App Store Connect → Upload**.
6. Complete metadata, screenshots, privacy details, and TestFlight review in [App Store Connect](https://appstoreconnect.apple.com/), then submit for App Review.

---

## 7. GitHub Actions CI/CD Automation

The workflow at `.github/workflows/android-release.yml` automatically builds and uploads both **APK** and **AAB** artifacts on every push to `main`, version tag (`v*`), or manual dispatch.

### Required GitHub Repository Secrets
Go to **GitHub Repository → Settings → Secrets and variables → Actions → New repository secret**:

| Secret Name | Required | Description |
| --- | --- | --- |
| `CAPACITOR_SERVER_URL` | Yes | Hosted HTTPS URL of your Next.js app (e.g., `https://shop.yourdomain.com`) |
| `ANDROID_KEYSTORE_BASE64` | For signed release | Base64-encoded `.jks` file (`base64 -w 0 myapp-release.jks` on Linux/macOS, or `[Convert]::ToBase64String([IO.File]::ReadAllBytes("myapp-release.jks"))` in PowerShell) |
| `ANDROID_KEYSTORE_PASSWORD` | For signed release | Keystore password |
| `ANDROID_KEY_ALIAS` | For signed release | Key alias (e.g., `myapp-key`) |
| `ANDROID_KEY_PASSWORD` | For signed release | Key password |
| `NEXT_PUBLIC_API_URL` | Optional | Defaults to `/api/v1` |

*(If signing secrets are omitted during early testing, the workflow still succeeds and uploads unsigned release APK/AAB artifacts.)*

---

## 8. Push Notifications Setup (Firebase FCM & APNs)

- **Android**: Create a Firebase project for `com.nemiraj.myapp`, download `google-services.json`, and place it in `android/app/google-services.json` (gitignored). `android/app/build.gradle` automatically applies the `com.google.gms.google-services` plugin when present.
- **iOS**: Enable Push Notifications in Xcode, upload your APNs Auth Key (`.p8`) to Firebase Cloud Messaging (or your push provider), and handle device tokens saved in `localStorage.getItem('ma_push_token')`.
