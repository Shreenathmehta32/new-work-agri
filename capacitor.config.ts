import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Krishi Mitra Android shell.
 *
 * WHY a remote URL instead of bundled files?
 * This is a Next.js app with server actions (src/services/*, src/ai/flows/*)
 * and server-side API keys (DATA_GOV_IN_API_KEY, weather, Gemini).
 * A static export inside the APK would break AI / mandi / weather and would
 * risk leaking keys. So the APK is a native shell that loads the DEPLOYED
 * HTTPS site; everything keeps running on the server.
 *
 * Defaults to the deployed site (https://new-work-agri.vercel.app).
 * Override with CAPACITOR_SERVER_URL if the site ever moves.
 */
const serverUrl =
  process.env.CAPACITOR_SERVER_URL?.trim() ||
  'https://new-work-agri.vercel.app';

const config: CapacitorConfig = {
  appId: 'in.krishimitra.app',
  appName: 'Krishi Mitra',
  // Minimal local fallback page only (shown if the remote site cannot load).
  // The real app is NOT bundled here.
  webDir: 'mobile-web',
  server: {
    url: serverUrl,
    // HTTPS only in the shipped app. For a local http:// dev server test,
    // temporarily set CAPACITOR_ALLOW_CLEARTEXT=1.
    cleartext: process.env.CAPACITOR_ALLOW_CLEARTEXT === '1',
    androidScheme: 'https',
  },
  android: {
    // Lets the WebView use the site's camera/mic/location web APIs where
    // Android + WebView permit them. See ANDROID.md for honest limits.
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
};

export default config;
