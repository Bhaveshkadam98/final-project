// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDAkGjzhJ0gOqm6oxFIeOFbOy9ZjL7amIg",
  authDomain: "devtube-fcd02.firebaseapp.com",
  projectId: "devtube-fcd02",
  storageBucket: "devtube-fcd02.firebasestorage.app",
  messagingSenderId: "725948492571",
  appId: "1:725948492571:web:e050478f728b525d90c1be",
  measurementId: "G-HG2HVMVEEQ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Analytics (optional)
export const analytics = getAnalytics(app);

export default app;