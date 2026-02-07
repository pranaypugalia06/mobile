import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBxkS6UiMoVQnqH5_K76yJl-yEEyUUmZUE",
  authDomain: "anything-9c4d5.firebaseapp.com",
  projectId: "anything-9c4d5",
  storageBucket: "anything-9c4d5.firebasestorage.app",
  messagingSenderId: "908771662753",
  appId: "1:908771662753:web:af5befcc640747b6d949e0",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export default app;
