// src/lib/firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
   apiKey: "AIzaSyDbH_o4TtxZvKkjpq920-qFDtm1noG4Zn4",
   authDomain: "medzone-64b8a.firebaseapp.com",
   projectId: "medzone-64b8a",
   storageBucket: "medzone-64b8a.firebasestorage.app",
   messagingSenderId: "772667280839",
   appId: "1:772667280839:web:9e294988d7c1ae9bba9de2",
   measurementId: "G-JYSS8KB19R"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app); 