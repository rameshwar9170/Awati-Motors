import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD2rJlCWGyeuUYVgjpcHy3VLGh0t18it1E",
  authDomain: "garage-management-59a10.firebaseapp.com",
  databaseURL: "https://garage-management-59a10-default-rtdb.firebaseio.com", // <-- Add this
  projectId: "garage-management-59a10",
  storageBucket: "garage-management-59a10.appspot.com",
  messagingSenderId: "242791823879",
  appId: "1:242791823879:web:1e3e91947bb61b4c8f08a2",
  measurementId: "G-N4SHL2G3VF",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app); // Realtime Database

export { auth, db };
