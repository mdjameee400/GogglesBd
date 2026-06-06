// Firebase Initialization for Goggles BD
// All config values are loaded from .env (VITE_* prefix for Vite exposure)
// Copy .env.example → .env and fill in your Firebase project credentials.

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  addDoc,
  serverTimestamp 
} from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';

// Validate that required env variables are present
const requiredEnvVars = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
];

const missingVars = requiredEnvVars.filter(
  (key) => !import.meta.env[key]
);

if (missingVars.length > 0) {
  console.error(
    '[GogglesBD Firebase] Missing environment variables:\n',
    missingVars.join('\n'),
    '\n→ Copy .env.example to .env and fill in your Firebase credentials.'
  );
}

// Web App Firebase configuration – loaded exclusively from .env
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId:     import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Initialize App
const app = initializeApp(firebaseConfig);

// Initialize Services
const auth = getAuth(app);
const db   = getFirestore(app);

// Initialize Google Analytics (browser-only, async-safe)
let analytics = null;
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) analytics = getAnalytics(app);
    })
    .catch((err) => {
      console.warn('[GogglesBD Analytics] Not supported:', err.message);
    });
}

// Authentication Provider – Google Sign-In
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account', // Always prompt the user to pick an account
});

export { 
  auth, 
  db, 
  analytics,
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  collection, 
  addDoc,
  serverTimestamp
};
