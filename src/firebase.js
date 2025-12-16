import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCK5yY_RjK7gktNJdUdK_KhanNCQYmlwB4",
  authDomain: "inventory-app-ca9b5.firebaseapp.com",
  projectId: "inventory-app-ca9b5",
  storageBucket: "inventory-app-ca9b5.firebasestorage.app",
  messagingSenderId: "355439023491",
  appId: "1:355439023491:web:f180ed49c941bd3f4d12b6",
  measurementId: "G-5TZZVH7XJC",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
