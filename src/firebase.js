import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import { getDatabase } from 'firebase/database';

/**
 * FURNTECK Cricket Tournament 2026 — Firebase Configuration
 *
 * NOTE: If your Realtime Database was created in a region other than US (us-central1),
 * e.g., Asia Southeast (Singapore), replace `databaseURL` below (or set VITE_FIREBASE_DATABASE_URL)
 * with the exact URL shown at the top of Firebase Console → Realtime Database.
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDka-i6G_Giis2LjRX-RB4qgQ5LykixJZY',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'furnteck-cricket-2026.firebaseapp.com',
  databaseURL:
    import.meta.env.VITE_FIREBASE_DATABASE_URL ||
    'https://furnteck-cricket-2026-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'furnteck-cricket-2026',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'furnteck-cricket-2026.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '767103815565',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID || '1:767103815565:web:e76e847789aee5615db7c4',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-14CVZ2P68J',
};

function isConfigured(cfg) {
  if (!cfg.apiKey || !cfg.databaseURL || !cfg.projectId) return false;
  const values = [cfg.apiKey, cfg.databaseURL, cfg.projectId];
  return values.every(
    (v) =>
      typeof v === 'string' &&
      v.trim().length > 0 &&
      !v.includes('YOUR_') &&
      !v.includes('PLACEHOLDER')
  );
}

export const isFirebaseConfigured = isConfigured(firebaseConfig);
export const TOURNAMENT_DB_PATH = 'tournament';
export const LOCAL_STORAGE_KEY = 'furnteck_cricket_tournament_v1';
export const LOCAL_SYNC_EVENT = 'furnteck-tournament-local-update';

let app = null;
let database = null;
let analytics = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    database = getDatabase(app);

    if (typeof window !== 'undefined') {
      isAnalyticsSupported()
        .then((supported) => {
          if (supported && app) {
            analytics = getAnalytics(app);
          }
        })
        .catch(() => {
          // Analytics may be blocked by browser privacy extensions; safe to ignore
        });
    }
  } catch (err) {
    console.warn('[FURNTECK] Firebase initialization failed; falling back to Demo Mode:', err);
    app = null;
    database = null;
  }
}

export { app, database, analytics };
