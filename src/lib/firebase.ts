import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
} from 'firebase/auth';
import appletConfig from '../../firebase-applet-config.json';

interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

const PLACEHOLDER_PATTERNS = ['remixed-project-id', 'your_', 'my_firebase', 'placeholder'];

function isNonEmptyRealValue(val: string | undefined): val is string {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  return !PLACEHOLDER_PATTERNS.some((p) => lower.includes(p));
}

function resolveFirebaseConfig(): FirebaseWebConfig | null {
  const envApiKey = import.meta.env.VITE_FIREBASE_API_KEY as string | undefined;
  const envAuthDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined;
  const envProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined;
  const envStorageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined;
  const envMessagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined;
  const envAppId = import.meta.env.VITE_FIREBASE_APP_ID as string | undefined;

  const fallback = (appletConfig ?? {}) as Partial<FirebaseWebConfig>;

  const apiKey = isNonEmptyRealValue(envApiKey) ? envApiKey.trim() : fallback.apiKey;
  const authDomain = isNonEmptyRealValue(envAuthDomain) ? envAuthDomain.trim() : fallback.authDomain;
  const projectId = isNonEmptyRealValue(envProjectId) ? envProjectId.trim() : fallback.projectId;
  const storageBucket = isNonEmptyRealValue(envStorageBucket)
    ? envStorageBucket.trim()
    : fallback.storageBucket;
  const messagingSenderId = isNonEmptyRealValue(envMessagingSenderId)
    ? envMessagingSenderId.trim()
    : fallback.messagingSenderId;
  const appId = isNonEmptyRealValue(envAppId) ? envAppId.trim() : fallback.appId;

  if (
    !isNonEmptyRealValue(apiKey) ||
    !isNonEmptyRealValue(authDomain) ||
    !isNonEmptyRealValue(projectId) ||
    !isNonEmptyRealValue(appId)
  ) {
    return null;
  }

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket,
    messagingSenderId,
    appId,
  };
}

const resolvedConfig = resolveFirebaseConfig();

let firebaseApp: FirebaseApp | null = null;
let firebaseAuth: Auth | null = null;
let configInitError: string | null = null;

if (resolvedConfig) {
  try {
    firebaseApp = getApps().length > 0 ? getApps()[0] : initializeApp(resolvedConfig);
    firebaseAuth = getAuth(firebaseApp);
    setPersistence(firebaseAuth, browserLocalPersistence).catch(() => {
      // Persistence falls back to default browser session if storage is restricted
    });
  } catch (err) {
    configInitError =
      err instanceof Error ? err.message : 'Unable to initialize Firebase Authentication.';
    firebaseApp = null;
    firebaseAuth = null;
  }
} else {
  configInitError =
    'Firebase configuration is missing. Set VITE_FIREBASE_* environment variables or provide firebase-applet-config.json.';
}

export const auth = firebaseAuth;
export const isFirebaseConfigured = Boolean(firebaseApp && firebaseAuth && !configInitError);
export const firebaseConfigError = configInitError;
export const activeFirebaseProjectId = resolvedConfig?.projectId ?? null;
export const activeFirebaseAuthDomain = resolvedConfig?.authDomain ?? null;

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export function getReadableAuthError(error: unknown): string {
  if (!error || typeof error !== 'object') {
    return 'Authentication failed. Please try again.';
  }

  const code = 'code' in error && typeof error.code === 'string' ? error.code : '';
  const message = 'message' in error && typeof error.message === 'string' ? error.message : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing authentication. Click "Continue with Google" to try again.';
    case 'auth/cancelled-popup-request':
      return 'A previous sign-in request was cancelled. Please try signing in again.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google Sign-In popup. Please allow popups for this site and retry.';
    case 'auth/unauthorized-domain':
      return `This domain (${typeof window !== 'undefined' ? window.location.hostname : 'current host'}) is not authorized in Firebase Authentication. Add it under Firebase Console → Authentication → Settings → Authorized domains.`;
    case 'auth/network-request-failed':
      return 'Network error while connecting to Google Authentication. Please verify your connection and try again.';
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is currently disabled in Firebase Console. Enable Google under Authentication → Sign-in method.';
    case 'auth/user-disabled':
      return 'This Google account has been disabled in Firebase Authentication.';
    case 'auth/invalid-api-key':
      return 'Invalid Firebase API key. Please check your Firebase configuration.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method.';
    default:
      return message || 'Unable to sign in with Google right now. Please try again.';
  }
}
