import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCq5IJMh83_ef6PGZ2Ylg3eT8Ol-tBa2Zs",
  authDomain: "clinique-el-amel.firebaseapp.com",
  projectId: "clinique-el-amel",
  storageBucket: "clinique-el-amel.firebasestorage.app",
  messagingSenderId: "259187785541",
  appId: "1:259187785541:web:7639a958c9c6c6d032882c",
  measurementId: "G-VHQKVHWMJS"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;