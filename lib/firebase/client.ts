import { FirebaseApp, FirebaseOptions, getApp, getApps, initializeApp } from "firebase/app";
import { Firestore, getFirestore } from "firebase/firestore";
import { FirebaseStorage, getStorage } from "firebase/storage";

function readEnvValue(value: string | undefined) {
  return value?.trim() ?? "";
}

const rawFirebaseEnv = {
  NEXT_PUBLIC_FIREBASE_API_KEY: readEnvValue(process.env.NEXT_PUBLIC_FIREBASE_API_KEY),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: readEnvValue(
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  ),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: readEnvValue(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID),
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: readEnvValue(
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  ),
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: readEnvValue(
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  ),
  NEXT_PUBLIC_FIREBASE_APP_ID: readEnvValue(process.env.NEXT_PUBLIC_FIREBASE_APP_ID),
};

const resolvedStorageBucket =
  rawFirebaseEnv.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
  (rawFirebaseEnv.NEXT_PUBLIC_FIREBASE_PROJECT_ID
    ? `${rawFirebaseEnv.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.firebasestorage.app`
    : "");

export const firebaseEnv = {
  ...rawFirebaseEnv,
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: resolvedStorageBucket,
};

export const missingFirebaseEnvKeys = Object.entries(firebaseEnv)
  .filter(([, value]) => value.length === 0)
  .map(([key]) => key);

export const firebaseConfigReady = missingFirebaseEnvKeys.length === 0;

export const firebaseConfig: FirebaseOptions | null = firebaseConfigReady
  ? {
      apiKey: firebaseEnv.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: firebaseEnv.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: firebaseEnv.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: firebaseEnv.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: firebaseEnv.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: firebaseEnv.NEXT_PUBLIC_FIREBASE_APP_ID,
    }
  : null;

if (typeof window !== "undefined" && !firebaseConfigReady) {
  console.warn("[firebase] Missing environment variables:", missingFirebaseEnvKeys);
}

export const app: FirebaseApp | null = firebaseConfig
  ? getApps().length
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

export const db: Firestore | null = app ? getFirestore(app) : null;
export const storage: FirebaseStorage | null = app ? getStorage(app) : null;

export function requireFirestore() {
  if (!db) {
    throw new Error(
      `Firestore is not configured. Missing Firebase env keys: ${missingFirebaseEnvKeys.join(", ")}`,
    );
  }

  return db;
}

export function requireStorage() {
  if (!storage) {
    throw new Error(
      `Firebase Storage is not configured. Missing Firebase env keys: ${missingFirebaseEnvKeys.join(", ")}`,
    );
  }

  return storage;
}
