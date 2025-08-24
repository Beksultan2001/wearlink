import { initializeApp } from 'firebase/app'
import { getDatabase, Database } from 'firebase/database'
import { getAnalytics } from 'firebase/analytics'
import { getStorage } from 'firebase/storage'

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCZX1nz1nE1r1x3WGqFwdkAXSZXDYCPlNc",
  authDomain: "greenapp-a0c82.firebaseapp.com",
  databaseURL: "https://greenapp-a0c82-default-rtdb.firebaseio.com",
  projectId: "greenapp-a0c82",
  storageBucket: "greenapp-a0c82.appspot.com",
  messagingSenderId: "771253350640",
  appId: "1:771253350640:web:39d0ab9b7c8b0b1a6d1235",
  measurementId: "G-C86GT2DC0Q"
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Realtime Database and get a reference to the service
export const database: Database = getDatabase(app)

// Initialize Firebase Storage
export const storage = getStorage(app)

// Initialize Analytics (optional)
export const analytics = getAnalytics(app)

export default app
