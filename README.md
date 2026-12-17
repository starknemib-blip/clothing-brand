# MAHYAM — Next.js Full-Stack Storefront & Capacitor Mobile App (Android + iOS)

Full-stack **Next.js 15 App Router** e-commerce platform packaged as native **Android (`.aab` / `.apk`)** and **iOS (`.ipa`)** mobile apps using **Capacitor 9**, with automated cloud builds via **GitHub Actions** (no MacBook required).

- **App Name**: `My App`
- **Bundle ID / Application ID**: `com.nemiraj.myapp`
- **Mobile Framework**: Capacitor 9 (`@capacitor/android`, `@capacitor/ios` via Swift Package Manager)
- **Live Hosted Backend**: Next.js 15 App Router + MongoDB Atlas on Vercel (`https://clothing-brand-rho-nine.vercel.app`)

---

## Automated Android AAB & iOS IPA Builds (GitHub Actions)

Two workflows live under `.github/workflows/`:
1. **`.github/workflows/android-release.yml`** — Runs automatically on every push to `main` (existing Android APK & AAB build, preserved untouched).
2. **`.github/workflows/mobile-release.yml`** — Manual (`workflow_dispatch`) and release-tag (`v*`) pipeline that builds:
   - **Android** on `ubuntu-latest` → uploads **`app-release.aab`** + build logs
   - **iOS** on `macos-26-intel` (Xcode + Swift Package Manager) → uploads signed **`app-release.ipa`** + build logs *(and optionally uploads directly to App Store Connect / TestFlight without a MacBook)*

---

## 1. Configure GitHub Secrets

Open your GitHub repository → **Settings → Secrets and variables → Actions → New repository secret**.

### General
| Secret | Required | Description |
| --- | --- | --- |
| `CAPACITOR_SERVER_URL` | Recommended | Live HTTPS URL of your hosted Next.js app (defaults to `https://clothing-brand-rho-nine.vercel.app` if omitted) |
| `NEXT_PUBLIC_API_URL` | Optional | Defaults to `/api/v1` |

### Android Release Signing (Google Play)
| Secret | Required For Signed AAB | Description |
| --- | --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Yes | Base64-encoded `.jks` keystore file |
| `ANDROID_KEYSTORE_PASSWORD` | Yes | Keystore password |
| `ANDROID_KEY_ALIAS` | Yes | Key alias inside the keystore |
| `ANDROID_KEY_PASSWORD` | Yes | Key password |

Encode your keystore on Windows 11 PowerShell:
```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\secure\myapp-release.jks")) | Set-Clipboard
```

### iOS Release Signing (Apple App Store / TestFlight)
| Secret | Required For Signed IPA | Description |
| --- | --- | --- |
| `APPLE_TEAM_ID` | Yes | 10-character Apple Developer Team ID (found in Apple Developer → Membership details) |
| `APPLE_CERTIFICATE_BASE64` | Yes | Base64-encoded Apple Distribution `.p12` certificate |
| `APPLE_CERTIFICATE_PASSWORD` | Yes | Password used when exporting the `.p12` file |
| `APPLE_PROVISIONING_PROFILE_BASE64` | Yes | Base64-encoded `.mobileprovision` profile for `com.nemiraj.myapp` |

### Optional: Automatic App Store Connect Upload (No MacBook Required)
| Secret | Required When `upload_to_app_store = true` | Description |
| --- | --- | --- |
| `APPLE_API_KEY_ID` | Yes | App Store Connect API Key ID (e.g., `ABC123DEF4`) |
| `APPLE_API_ISSUER_ID` | Yes | App Store Connect Issuer UUID |
| `APPLE_API_PRIVATE_KEY_BASE64` | Yes | Base64-encoded `AuthKey_XXXXXXXXXX.p8` private key |

> **Important:** Never commit `.jks`, `.p12`, `.mobileprovision`, `.p8`, or `.env.local` files to Git. All of these are ignored in `.gitignore`.

---

## 2. Configure Apple Developer Signing (From Windows 11 — No MacBook Needed)

You need an active **Apple Developer Program** account (\$99/year) to sign and distribute iOS apps. You can generate all signing files directly on Windows 11 using OpenSSL (included with Git for Windows at `C:\Program Files\Git\usr\bin\openssl.exe`):

### Step A — Register App ID
1. Sign in at [developer.apple.com/account](https://developer.apple.com/account) → **Certificates, Identifiers & Profiles → Identifiers → +**.
2. Choose **App IDs → App**, enter Description `My App`, and Explicit Bundle ID: **`com.nemiraj.myapp`**.
3. Enable any needed capabilities (e.g., **Push Notifications**) and click **Register**.

### Step B — Create Distribution Certificate (`.p12`) on Windows 11
1. Generate a private key and CSR in PowerShell (using Git's OpenSSL):
   ```powershell
   & "C:\Program Files\Git\usr\bin\openssl.exe" genrsa -out ios_dist.key 2048
   & "C:\Program Files\Git\usr\bin\openssl.exe" req -new -key ios_dist.key -out ios_dist.csr -subj "/CN=My App Distribution/C=IN"
   ```
2. In Apple Developer → **Certificates → + → Apple Distribution**, upload `ios_dist.csr`, and download `distribution.cer`.
3. Convert `distribution.cer` + `ios_dist.key` into a password-protected `.p12` file:
   ```powershell
   & "C:\Program Files\Git\usr\bin\openssl.exe" x509 -in distribution.cer -inform DER -out distribution.pem -outform PEM
   & "C:\Program Files\Git\usr\bin\openssl.exe" pkcs12 -export -inkey ios_dist.key -in distribution.pem -out distribution.p12
   ```
4. Base64-encode `distribution.p12` and save it as `APPLE_CERTIFICATE_BASE64` (and its password as `APPLE_CERTIFICATE_PASSWORD`):
   ```powershell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("distribution.p12")) | Set-Clipboard
   ```

### Step C — Create App Store Provisioning Profile (`.mobileprovision`)
1. In Apple Developer → **Profiles → + → App Store Connect** (or **Ad Hoc** for direct device testing).
2. Select App ID **`com.nemiraj.myapp`** and the **Apple Distribution** certificate you just created.
3. Name it (e.g., `MyApp_AppStore`), download the `.mobileprovision` file, base64-encode it, and save as `APPLE_PROVISIONING_PROFILE_BASE64`:
   ```powershell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("MyApp_AppStore.mobileprovision")) | Set-Clipboard
   ```

### Step D — Create App Store Connect API Key (for Direct Upload from GitHub Actions)
1. Go to [appstoreconnect.apple.com](https://appstoreconnect.apple.com) → **Users and Access → Integrations → App Store Connect API → Generate API Key** (Role: **App Manager**).
2. Copy **Issuer ID** (`APPLE_API_ISSUER_ID`) and **Key ID** (`APPLE_API_KEY_ID`).
3. Download `AuthKey_<KEY_ID>.p8`, base64-encode it, and save as `APPLE_API_PRIVATE_KEY_BASE64`:
   ```powershell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("AuthKey_XXXX.p8")) | Set-Clipboard
   ```

> **What happens if Apple signing secrets are not configured yet?**  
> The iOS workflow will **not** pretend an unsigned build is ready for the App Store. Instead, it runs a full Xcode Release compilation verification on `macos-26-intel`, uploads the Xcode build logs, and prints a clear summary listing the missing secrets required to export a signed `app-release.ipa`.

---

## 3. Trigger the Workflow

### Option A — Manual Run (`workflow_dispatch`)
1. Open your GitHub repository → **Actions** tab.
2. Select **Mobile Release (Android AAB & iOS IPA)** from the left sidebar.
3. Click **Run workflow**:
   - **platform**: `both`, `android`, or `ios`
   - **version_name**: e.g., `1.0.1`
   - **version_code**: leave blank to auto-increment using the GitHub run number
   - **ios_export_method**: `app-store-connect` (Play/App Store release) or `ad-hoc`
   - **upload_to_app_store**: check `true` to upload the signed IPA straight to TestFlight/App Store Connect
4. Click **Run workflow**.

### Option B — Release Tag
```bash
git tag v1.0.0
git push origin v1.0.0
```
Pushing any `v*` tag automatically triggers both the Android AAB and iOS IPA jobs.

---

## 4. Download the Android AAB (`app-release.aab`)

1. Open the completed run in **GitHub → Actions → Mobile Release (Android AAB & iOS IPA)**.
2. Scroll down to the **Artifacts** section.
3. Download **`android-aab-<version>-<build>`** and extract it to get **`app-release.aab`**.
4. Upload `app-release.aab` to **Google Play Console → Testing / Production → Create new release**.

---

## 5. Download the iOS IPA (`app-release.ipa`)

1. Once Apple signing secrets are configured, open the completed run in **GitHub → Actions → Mobile Release (Android AAB & iOS IPA)**.
2. Scroll down to the **Artifacts** section.
3. Download **`ios-ipa-<version>-<build>`** and extract it to get **`app-release.ipa`**.

---

## 6. Submit the IPA to App Store Connect (Without a MacBook)

1. In [App Store Connect](https://appstoreconnect.apple.com) → **My Apps → + → New App**, create an iOS app with Bundle ID **`com.nemiraj.myapp`**.
2. Add your 3 App Store Connect API secrets (`APPLE_API_KEY_ID`, `APPLE_API_ISSUER_ID`, `APPLE_API_PRIVATE_KEY_BASE64`) in GitHub Secrets.
3. Trigger **Mobile Release (Android AAB & iOS IPA)** with **`upload_to_app_store: true`** and **`ios_export_method: app-store-connect`**.
4. GitHub Actions automatically runs `xcrun altool --upload-app` on `macos-26-intel` to submit `app-release.ipa` directly to App Store Connect.
5. Within 10–20 minutes, the build appears under **TestFlight** in App Store Connect — test it on an iPhone via TestFlight, complete your App Store screenshots & privacy form, and click **Submit for Review**.

*(Alternatively, if you have access to a Mac later, you can upload the downloaded `app-release.ipa` using Apple's **Transporter** app.)*

---

## 7. Troubleshooting Build Failures

| Symptom | Cause | Fix |
| --- | --- | --- |
| **`No valid Apple signing identity found`** | `.p12` password mismatch or missing private key inside `.p12` | Re-export `.p12` ensuring both private key (`ios_dist.key`) and `distribution.pem` are bundled, and double-check `APPLE_CERTIFICATE_PASSWORD` |
| **`Provisioning profile doesn't include signing certificate`** | Profile was generated with a different Distribution Certificate | Edit the profile in Apple Developer Portal, attach the exact certificate from `APPLE_CERTIFICATE_BASE64`, re-download, and update `APPLE_PROVISIONING_PROFILE_BASE64` |
| **`Provisioning profile doesn't match bundle identifier`** | Profile App ID is not `com.nemiraj.myapp` | Ensure the App ID in Apple Developer Portal is exactly `com.nemiraj.myapp` (matching `capacitor.config.js` and `project.pbxproj`) |
| **`The bundle version must be higher than previously uploaded`** | Same `version_code` / build number reused | Leave `version_code` blank (auto-increments with `github.run_number`) or specify a higher integer |
| **iOS SPM fails to resolve `capacitor-ios`** | Windows backslash symlink in `CapApp-SPM/symlinks/capacitor-ios` | Already handled automatically in `.github/workflows/mobile-release.yml` by recreating the POSIX symlink before `xcodebuild` |
| **Android AAB rejected by Google Play as unsigned** | `ANDROID_KEYSTORE_BASE64` secret not set | Add all 4 `ANDROID_*` signing secrets in GitHub Settings and re-run |
| **Need detailed Xcode or Gradle errors** | Step failed in CI | Download **`android-build-logs-*`** or **`ios-build-logs-*`** from the run's Artifacts section |

---

## Local Development

```bash
npm install
npm run dev      # Full-stack Next.js storefront + APIs on http://localhost:5173
npm run build    # Production build
npm start        # Production server
```

See [MOBILE_APP_SETUP.md](./MOBILE_APP_SETUP.md) for additional local Android Studio, Push Notification (FCM/APNs), and Capacitor configuration details.
