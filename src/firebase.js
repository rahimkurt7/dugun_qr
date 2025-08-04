import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBtkCWMfbfINgxBEZMCRUom3i6fU4tDomg",
  authDomain: "puzzle-f127c.firebaseapp.com",
  projectId: "puzzle-f127c",
  storageBucket: "puzzle-f127c.firebasestorage.app",
  messagingSenderId: "535782432725",
  appId: "1:535782432725:web:8da74883f27ec8af3ba75c"
};

console.log('Initializing Firebase with config:', firebaseConfig);

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);

console.log('Firebase initialized successfully');
console.log('Firestore instance:', db);
console.log('Storage instance:', storage);

export default app; 