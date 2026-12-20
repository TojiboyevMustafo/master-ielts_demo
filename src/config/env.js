const e = import.meta.env;

export const firebaseConfig = {
  apiKey: e.VITE_FIREBASE_API_KEY,
  authDomain: e.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: e.VITE_FIREBASE_PROJECT_ID,
  storageBucket: e.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: e.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: e.VITE_FIREBASE_APP_ID,
};
export const hasFirebaseConfig = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
/** Demo mode: forced by VITE_DEMO_MODE=true, or automatic when Firebase is not configured. */
export const DEMO_MODE = e.VITE_DEMO_MODE === 'true' || !hasFirebaseConfig;
export const FUNCTIONS_REGION = e.VITE_FIREBASE_FUNCTIONS_REGION || 'us-central1';
export const BOT_USERNAME = e.VITE_BOT_USERNAME || 'MasterIELTSInfoBot';
export const REQUIRE_TELEGRAM = e.VITE_REQUIRE_TELEGRAM !== 'false';
export const DEMO_ADMIN = { email: 'demo@masterielts.local', password: 'demo1234' };
