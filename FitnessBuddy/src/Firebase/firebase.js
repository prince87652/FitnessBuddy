// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { createUserWithEmailAndPassword, getAuth , GoogleAuthProvider, signInWithEmailAndPassword, signOut, updateProfile} from "firebase/auth";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDgGTTlK5sw7A9sgmFv7wOA71okP5HF8X4",
  authDomain: "fitnessbuddy-ac5b9.firebaseapp.com",
  projectId: "fitnessbuddy-ac5b9",
  storageBucket: "fitnessbuddy-ac5b9.firebasestorage.app",
  messagingSenderId: "1086454297867",
  appId: "1:1086454297867:web:2b499912a8536324735e0e",
  measurementId: "G-1KCTRBPV5Q"
};


const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
export const db = getFirestore(app)


export const signupWithEmail = async ({ email, password, displayName }) => {
  const res = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) {
    await updateProfile(res.user, { displayName });
  }
  return res.user;
};

export const loginWithEmail = async ({ email, password }) => {
  const res = await signInWithEmailAndPassword(auth, email, password);
  return res.user;
};

export const logoutAuth = async () => {
  await signOut(auth);
};