
import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAM7JJIAnhwqq_qqXXusSp0dV25Ph0qPZs",
  authDomain: "netora-7482b.firebaseapp.com",
  projectId: "netora-7482b",
  storageBucket: "netora-7482b.firebasestorage.app",
  messagingSenderId: "359223779168",
  appId: "1:359223779168:web:91b87909054f1626cf8805",
  measurementId: "G-8SBD5WQ0SP",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
