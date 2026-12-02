
import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyAp8KnXrtDfx5SsqBL7ecTy6idQTb2J_0g",
  authDomain: "water-purifier-e5425.firebaseapp.com",
  projectId: "water-purifier-e5425",
  storageBucket: "water-purifier-e5425.firebasestorage.app",
  messagingSenderId: "599784433383",
  appId: "1:599784433383:web:492ea966d62d490fdc2442",
};

const app = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApp();

export const db = getFirestore(app);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
