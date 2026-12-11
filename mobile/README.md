# Krishi Mitra — native mobile app (Expo / React Native)

A real native app. **No WebView, no website inside a shell.** Every screen is
native React Native and talks to the deployed Krishi Mitra backend
(`https://new-work-agri.vercel.app/api/*`, see `src/lib/config.ts`), so all
API keys stay server-side.

## Screens
- **Home** — greeting, live weather card, mandi highlight, quick actions
- **Mandi** — real AGMARKNET / data.gov.in prices, state picker, search,
  min / modal / max ₹ per quintal, actual data date, pull to refresh
- **Scan Crop (flagship)** — **direct in-app camera** (`expo-camera`
  `CameraView`): live preview, leaf frame, torch, front/back flip, capture →
  retake / use photo. The photo is resized to max 1280px JPEG 0.8 on the
  phone, then AI diagnosis with organic + chemical solutions. Gallery is the
  secondary option.
- **Crop Doctor** — ask a farming question (Hindi or English), chat-style answers
- **Weather** — phone GPS, big temperature, humidity/wind, farming advice, forecast
- **More** — govt schemes, FAQ (static reference lists), farm diary saved on the phone

Hindi + English toggle in the header (remembered). Large touch targets,
loading and honest error + retry states everywhere — nothing is faked when
the server or network fails.

## Stack
Expo SDK 58 · React Native 0.88 · React 19.3 · TypeScript · React Navigation
(bottom tabs) · expo-camera / image-picker / image-manipulator / location ·
AsyncStorage. Android package `in.krishimitra.app` (same id as the old shell,
so this APK replaces it on the phone).

## Run / build
```bash
cd mobile
npm install
python3 scripts/generate-icons.py   # icon/splash PNGs (not committed)
npx expo start                      # dev
npm run typecheck
```

`android/` and `ios/` are **generated** (`npx expo prebuild`) and gitignored —
`app.json` is the source of truth. CI
(`.github/workflows/android-native-apk.yml`) installs deps, generates icons,
prebuilds, and builds **`assembleRelease`** (debug-signed by the Expo
template). Release, not debug, on purpose: a React Native debug APK contains
no JS bundle and only works with a Metro dev server running, so it would be a
red error screen on a judge's phone.

## Honest limits
AI diagnosis/advice can be wrong (the app says so). Mandi prices update once
a day. Schemes/FAQ are static lists. The APK is debug-signed for the
hackathon, not Play Store ready.
