import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAuI1hiX5ViWAyW76XENK_T-gugz3DO9iI",
  authDomain: "portofolio-danil.firebaseapp.com",
  projectId: "portofolio-danil",
  storageBucket: "portofolio-danil.firebasestorage.app",
  messagingSenderId: "456119179285",
  appId: "1:456119179285:web:c593783ed300172a54561c"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// diteruskan biar file lain nggak perlu nulis alamat CDN lagi
export { signInWithEmailAndPassword, signOut, onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
export { collection, addDoc, getDocs, getDoc, setDoc, deleteDoc, doc, query, orderBy, where, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";