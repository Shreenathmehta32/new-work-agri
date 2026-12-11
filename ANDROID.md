# Krishi Mitra — Android APK

The APK is a **Capacitor native shell that loads the deployed Next.js site**.
It does not bundle the web app, on purpose: AI, mandi prices and weather run
as Next.js server actions with server-side API keys. Bundling a static export
would break those features and risk leaking keys. **No keys are in the APK.**
The phone needs internet.

- App name: **Krishi Mitra** (the name shown in the UI)
- App ID: `in.krishimitra.app`
- Capacitor 9 · Node 24 · JDK 21 · Android SDK 37 · min Android 8.0 (API 26)

## 1. Deployed website (done)

Live at **https://new-work-agri.vercel.app** (Vercel, Mumbai region — data.gov.in needs an India
region). Server env vars live there (`DATA_GOV_IN_API_KEY`,
`OPENWEATHER_API_KEY`, Gemini key). The APK shows exactly that site, so
website updates appear in the app without rebuilding the APK.

## 2. Build the APK on GitHub (no Android Studio needed)

Pushes to `main` that touch the Capacitor setup build the APK automatically.
You can also run it by hand: Repo → **Actions** → **Android APK (debug)** →
**Run workflow** (the deployed URL is the default; the `server_url` input or
repo variable `CAPACITOR_SERVER_URL` can override it). When the run finishes,
open it and download the **krishi-mitra-debug-apk** artifact (a zip
containing `app-debug.apk`; downloading artifacts needs a GitHub login).

The workflow refuses to build if the URL is a placeholder or not HTTPS.

## 3. Install on a phone

Copy `app-debug.apk` to the phone, tap it, and allow **Install unknown apps**
for your Files/browser app when Android asks. This is a debug APK for
hackathon/demo use — Google Play would need a signed release build (AAB).

## 4. Local alternative (Android Studio)

Needs Android Studio 2026.1.4+ (bundles JDK 21), SDK Platform 37, Node 24.

```bash
npm install --legacy-peer-deps
CAPACITOR_SERVER_URL=https://new-work-agri.vercel.app npx cap sync android
npx cap open android   # then Run, or: cd android && ./gradlew assembleDebug
```

Windows PowerShell: `$env:CAPACITOR_SERVER_URL="https://new-work-agri.vercel.app"; npx cap sync android`

The single config point is `capacitor.config.ts` (`CAPACITOR_SERVER_URL`).

## Honest limits (test these on a real phone before the demo)

- **Internet required.** Offline you only get the small retry page in `mobile-web/`.
- Permissions for location, camera and microphone are declared in
  `AndroidManifest.xml`, and file/photo upload from the WebView generally
  works. But **web geolocation and microphone/speech recognition inside an
  Android WebView are not guaranteed** — Capacitor may need native plugins
  (`@capacitor/geolocation`, a speech/camera plugin) and small code changes
  if the web APIs do not prompt correctly. Test Weather location, Scan Crop
  and Voice Query in the APK; if voice/location fail in the shell, demo those
  in the browser and treat plugins as the next step.
- Website updates appear in the APK immediately (same server) — no rebuild
  needed unless the URL, icon, name or permissions change.
- Default Capacitor icon/splash are still in place; swap
  `android/app/src/main/res/mipmap-*` when there is time.
