import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

const firebaseConfig = {
  apiKey: "AIzaSyCHZA6CzvskVt-rjY5rsIC3qE2IyTf7Hss",
  authDomain: "cafeteria-a70af.firebaseapp.com",
  databaseURL: "https://cafeteria-a70af-default-rtdb.firebaseio.com",
  projectId: "cafeteria-a70af",
  storageBucket: "cafeteria-a70af.firebasestorage.app",
  messagingSenderId: "172888008689",
  appId: "1:172888008689:web:673fd477fd7be9515e4650",
  measurementId: "G-B2FY8BMTLQ"
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()

import { getFirestore } from 'firebase/firestore'
export const db = getFirestore(app)