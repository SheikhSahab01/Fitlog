import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
const configuredProductionAuthDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN_PROD;
const normalizeAuthDomain = (value: string | undefined) => value
  ?.trim()
  .replace(/^https?:\/\//i, '')
  .replace(/\/.*$/, '')
  .toLowerCase();
const appHost = window.location.hostname.toLowerCase();
const firebaseAuthDomain = `${projectId}.firebaseapp.com`;
const configuredAuthDomain = normalizeAuthDomain(configuredProductionAuthDomain);
const productionAuthDomain = configuredAuthDomain && configuredAuthDomain !== appHost
  ? configuredAuthDomain
  : firebaseAuthDomain;
const authDomain = import.meta.env.PROD
  ? productionAuthDomain
  : import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain,
  projectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

export const firebaseConfigError =
  !firebaseConfig.apiKey ||
  !firebaseConfig.authDomain ||
  !firebaseConfig.projectId ||
  !firebaseConfig.appId
    ? 'Firebase is not configured. Add the VITE_FIREBASE_* values from your Firebase project.'
    : '';

export const app = firebaseConfigError ? null : getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = app ? getAuth(app) : null;
