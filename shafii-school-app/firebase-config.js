import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-analytics.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, query, orderBy } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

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
const analytics = getAnalytics(app);
const db = getFirestore(app);

window.shafiiFirebase = {
  app,
  analytics,
  db,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy
};
