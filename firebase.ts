
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Configuration for 'Islam Ashraf Ezz' Portfolio Project
const firebaseConfig = {
  apiKey: "AIzaSyAKqpgeCR8NP7F69qTettgrlvBHGd0Oyhc",
  authDomain: "islashez-f0620.firebaseapp.com",
  projectId: "islashez-f0620",
  storageBucket: "islashez-f0620.firebasestorage.app",
  messagingSenderId: "1041145542218",
  appId: "1:1041145542218:web:7355b0694aeb58279f58b3"
};

// Singleton pattern to prevent multiple initializations
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

// Initialize Firestore with explicit cache settings to avoid BloomFilter warnings
// and ensure robust offline persistence across tabs.
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});

const storage = getStorage(app);

export { app, auth, db, storage };
