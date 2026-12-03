import { getApp, getApps, initializeApp, FirebaseOptions } from 'firebase/app';
// @ts-ignore
import { getAuth, initializeAuth, getReactNativePersistence, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore, initializeFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'AIzaSyBtskfYwNES-E3QcrOYpHcz4XYsUzEzJ8g',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'food-partner-app-da4c0.firebaseapp.com',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'food-partner-app-da4c0',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'food-partner-app-da4c0.firebasestorage.app',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '637599114222',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '1:637599114222:web:8e5d7a748f7205de5024ff',
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID || 'G-3P26X9WGST',
};

// Initialize Firebase App
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Initialize Auth with AsyncStorage Persistence
let auth: ReturnType<typeof getAuth>;
if (Platform.OS === 'web') {
  auth = getAuth(app);
} else {
  try {
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    auth = getAuth(app);
  }
}

// Initialize Firestore with robust long-polling on React Native
function getFirestoreSettings() {
  const settings: any = {
    ignoreUndefinedProperties: true,
  };
  if (Platform.OS !== 'web') {
    settings.experimentalForceLongPolling = true;
    settings.experimentalLongPollingOptions = {
      timeoutSeconds: 30,
    };
  }
  return settings;
}

let db: ReturnType<typeof getFirestore>;
try {
  db = initializeFirestore(app, getFirestoreSettings());
} catch {
  db = getFirestore(app);
}

const storage = getStorage(app);

/**
 * Strips undefined properties recursively from an object payload before saving to Firestore.
 */
export function sanitizeFirestorePayload<T extends Record<string, any>>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  const result: Record<string, any> = {};
  for (const key of Object.keys(obj)) {
    const value = obj[key];
    if (value === undefined) {
      continue;
    }
    if (value !== null && typeof value === 'object') {
      if ((value as any)._methodName || (value as any).constructor?.name === 'FieldValue') {
        result[key] = value;
      } else if (Array.isArray(value)) {
        result[key] = value.map((item) => {
          if (item !== null && typeof item === 'object') {
            return sanitizeFirestorePayload(item);
          }
          return item;
        });
      } else if (value instanceof Date || typeof (value as any).toMillis === 'function') {
        result[key] = value;
      } else {
        result[key] = sanitizeFirestorePayload(value);
      }
    } else {
      result[key] = value;
    }
  }
  return result as T;
}

/**
 * Resolves the initial Firebase Auth user state without creating anonymous sessions
 */
export async function resolveCurrentUser(): Promise<User | null> {
  if (auth.currentUser) return auth.currentUser;

  return new Promise((resolve) => {
    let settled = false;
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!settled) {
        settled = true;
        unsub();
        resolve(user);
      }
    });

    setTimeout(() => {
      if (!settled) {
        settled = true;
        unsub();
        resolve(auth.currentUser);
      }
    }, 2000);
  });
}

export { app, auth, db, storage };

