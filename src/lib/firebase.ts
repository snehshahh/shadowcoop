import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getAuth, signInAnonymously } from 'firebase/auth';
import { getDatabase, connectDatabaseEmulator } from 'firebase/database';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: "AIzaSyAq2g3IaiLiCyQ6hdW8AX_oWI2T5rkbq-Y",
  authDomain: "shadowduo-mock.firebaseapp.com",
  databaseURL: process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL || "https://shadowduo-mock-default-rtdb.firebaseio.com",
  projectId: "shadowduo-mock",
  storageBucket: "shadowduo-mock.firebasestorage.app",
  messagingSenderId: "588539305445",
  appId: "1:588539305445:web:e4c2601f4609dbfc31e30c",
  measurementId: "G-MRFDR2SXTF"
};

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firebase Auth with React Native Persistence (AsyncStorage)
const auth = (() => {
  if (getApps().length === 0) {
    if (Platform.OS === 'web') {
      return getAuth(app);
    } else {
      try {
        const moduleName = 'firebase/auth/react-native';
        const { getReactNativePersistence } = require(moduleName);
        return initializeAuth(app, {
          persistence: getReactNativePersistence(AsyncStorage),
        });
      } catch (error) {
        console.warn("Firebase Native Persistence initialization failed, falling back to default:", error);
        return getAuth(app);
      }
    }
  } else {
    return getAuth(app);
  }
})();

const db = getDatabase(app);

// Enable emulator connection if specified in env (optional helper)
if (process.env.EXPO_PUBLIC_USE_FIREBASE_EMULATOR === 'true') {
  connectDatabaseEmulator(db, 'localhost', 9000);
}

export { app, db, auth };

export async function initAuth() {
  try {
    if (auth.currentUser) {
      return auth.currentUser;
    }
    const userCredential = await signInAnonymously(auth);
    return userCredential.user;
  } catch (error) {
    console.error("Firebase Anonymous Auth Error: ", error);
    throw error;
  }
}
