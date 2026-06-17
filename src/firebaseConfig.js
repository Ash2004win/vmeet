import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBfHAm3DwZI1BYBu6YCCV4T6sc1LrepkT8",
  authDomain: "vcapp1.firebaseapp.com",
  projectId: "vcapp1",
  storageBucket: "vcapp1.firebasestorage.app",
  messagingSenderId: "991968448273",
  appId: "1:991968448273:web:ce09c3a94a8bcb4bdac6b0",
  measurementId: "G-W5GKM97WBF"
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);