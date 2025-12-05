// firebaseConfig.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// config dari Project Settings → Web app
const firebaseConfig = {
  apiKey: "AIzaSyCWQCazFZjAC5xMZM2BPRwwKDFUb079xkU",
  authDomain: "chatapp-pbp-54dad.firebaseapp.com",
  projectId: "chatapp-pbp-54dad",
  storageBucket: "chatapp-pbp-54dad.firebasestorage.app",
  messagingSenderId: "575234325054",
  appId: "1:575234325054:web:4bae742bfc9e193ba0ef6f",
};

const app = initializeApp(firebaseConfig);


export const auth = getAuth(app);
export const db = getFirestore(app);
