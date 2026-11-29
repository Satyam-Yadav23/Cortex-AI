// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const apiKey = import.meta.env.VITE_FIREBASE_API_KEY
  ?.trim()
  .replace(/^["']|["']$/g, "");

if (!apiKey) {
  throw new Error("VITE_FIREBASE_API_KEY must be configured when building the frontend.");
}

const firebaseConfig = {
  apiKey,
  authDomain: "cortexai-satyam.firebaseapp.com",
  projectId: "cortexai-satyam",
  storageBucket: "cortexai-satyam.firebasestorage.app",
  messagingSenderId: "145682064419",
  appId: "1:145682064419:web:6b042b22bbcb331ee33d96"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();