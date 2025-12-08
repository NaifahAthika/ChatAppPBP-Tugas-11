// firebaseConfig.ts
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getAuth, initializeAuth, type Auth } from "firebase/auth";

// @ts-ignore: getReactNativePersistence memang ada di runtime, tapi belum terdeklarasi di tipe TS
import { getReactNativePersistence } from "firebase/auth";


// config dari Project Settings → Web app
const firebaseConfig = {
  apiKey: "AIzaSyCWQCazFZjAC5xMZM2BPRwwKDFUb079xkU",
  authDomain: "chatapp-pbp-54dad.firebaseapp.com",
  projectId: "chatapp-pbp-54dad",
  storageBucket: "chatapp-pbp-54dad.firebasestorage.app",
  messagingSenderId: "575234325054",
  appId: "1:575234325054:web:4bae742bfc9e193ba0ef6f",
};

// Avoid reinitializing app/auth on Fast Refresh
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Use React Native persistence so auth session survives offline/refresh
let auth: Auth;
try {
  // initializeAuth is required for React Native; throws if called twice
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (e) {
  // if already initialized (Fast Refresh), fallback to getAuth
  auth = getAuth(app);
}

export { auth };
export const db = getFirestore(app);
