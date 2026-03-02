// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCoBItWFxrxr-JZQQHMcevOyXaQ08Nh_Ss",
  authDomain: "aura-clothing-4444d.firebaseapp.com",
  projectId: "aura-clothing-4444d",
  storageBucket: "aura-clothing-4444d.firebasestorage.app",
  messagingSenderId: "220556841725",
  appId: "1:220556841725:web:ffd8dfca2ea79da56d2494",
  measurementId: "G-4X4H26DVV8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// ✅ ADD THESE (important)
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();