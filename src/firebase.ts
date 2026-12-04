import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, setPersistence, browserLocalPersistence, type User } from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc, collection, query, where, onSnapshot, updateDoc, deleteDoc, serverTimestamp, getDocFromServer } from "firebase/firestore";

// Initialize Firebase SDK
// Config comes from VITE_FIREBASE_* variables in .env.local (see .env.example).
const env = import.meta.env;
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};
if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  throw new Error('Missing Firebase config. Copy .env.example to .env.local and fill in your VITE_FIREBASE_* values.');
}

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
// Leave VITE_FIREBASE_FIRESTORE_DATABASE_ID empty to use the "(default)" database.
export const db = env.VITE_FIREBASE_FIRESTORE_DATABASE_ID ? getFirestore(app, env.VITE_FIREBASE_FIRESTORE_DATABASE_ID) : getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Auth helper functions
setPersistence(auth, browserLocalPersistence).catch(() => undefined);

async function assertGoogleUser(user: User): Promise<void> {
  if (!user.emailVerified) {
    await signOut(auth);
    throw new Error("Please verify your email address before logging in.");
  }
  const isGoogle = user.providerData.some(p => p.providerId === 'google.com');
  if (!isGoogle) {
    await signOut(auth);
    throw new Error("Only Google login is permitted.");
  }
}

const REDIRECT_FALLBACK_CODES = [
  'auth/popup-blocked',
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
  'auth/operation-not-supported-in-this-environment',
];

/**
 * Popup sign-in first (fast on desktop). Phones, installed PWAs and strict
 * browsers block popups, so those fall back to a full-page redirect; the
 * result is picked up by completeRedirectSignIn() when the page reloads.
 * Resolves to true when signed in, false when a redirect was started.
 */
export const signInWithGoogle = async (): Promise<boolean> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    await assertGoogleUser(result.user);
    return true;
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code && REDIRECT_FALLBACK_CODES.includes(code)) {
      await signInWithRedirect(auth, googleProvider);
      return false;
    }
    throw error;
  }
};

let redirectResultPromise: Promise<boolean> | null = null;

// getRedirectResult can only be consumed once per page load, so memoise it
// (React StrictMode mounts effects twice in development).
export const completeRedirectSignIn = (): Promise<boolean> => {
  redirectResultPromise ??= (async () => {
    const result = await getRedirectResult(auth);
    if (!result) return false;
    await assertGoogleUser(result.user);
    return true;
  })();
  return redirectResultPromise;
};

export function describeAuthError(error: unknown): string {
  const code = (error as { code?: string }).code;
  switch (code) {
    case 'auth/unauthorized-domain':
      return `This website address (${window.location.hostname}) isn't authorised for Google sign-in yet. The site owner needs to add it under Firebase → Authentication → Settings → Authorized domains.`;
    case 'auth/network-request-failed':
      return 'Network problem while signing in. Check your connection and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return '';
    case 'auth/operation-not-allowed':
      return 'Google sign-in is not enabled for this project in Firebase.';
    default:
      return error instanceof Error ? error.message : 'Sign-in failed. Please try again.';
  }
}
export const logout = () => signOut(auth);

// Firestore error handler
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Test connection
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if(error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. ");
    }
  }
}
testConnection();
