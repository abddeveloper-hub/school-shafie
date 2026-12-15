import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-analytics.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app-check.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  limit,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyANLohXyv6U-Hsw8n9N1cwPyOxdl46DzDQ",
  authDomain: "shafii-school.firebaseapp.com",
  projectId: "shafii-school",
  storageBucket: "shafii-school.firebasestorage.app",
  messagingSenderId: "542836508457",
  appId: "1:542836508457:web:0729c776643a841b611938",
  measurementId: "G-QDWMH6SP7L"
};

const app = initializeApp(firebaseConfig);
const appCheck = initializeAppCheck(app, {
  provider: new ReCaptchaEnterpriseProvider("6LcpQUguAAAAAI_-wXWq9f_le-VRI_I5d-jPXbRq"),
  isTokenAutoRefreshEnabled: true
});
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);

window.shafiiFirebase = {
  app,
  appCheck,
  analytics,
  auth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  db,
  collection,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  limit,
  serverTimestamp
};
