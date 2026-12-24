import { initializeApp } from 'firebase/app'
import { getAuth, connectAuthEmulator } from 'firebase/auth'
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore'
import { getStorage, connectStorageEmulator } from 'firebase/storage'

let clientFirebaseInitialized = false
let clientDb = null
let clientAuth = null
let clientStorage = null

export const useClientFirebase = () => {
  if (process.server) {
    return {
      db: null,
      auth: null,
      storage: null
    }
  }

  if (!clientFirebaseInitialized && process.client) {
    try {
      const firebaseConfig = {
        apiKey: "AIzaSyDaMUzqQ_HLNI2yrzFAgioucAZ2ipAmXH8",
        authDomain: "bakery-house-bf7a5.firebaseapp.com",
        projectId: "bakery-house-bf7a5",
        storageBucket: "bakery-house-bf7a5.appspot.com",
        messagingSenderId: "433307387606",
        appId: "1:433307387606:web:b47a7378ac07ae9e940d80",
        measurementId: "G-5X6YLGVP1Z"
      }

      const app = initializeApp(firebaseConfig)

      clientAuth = getAuth(app)
      clientDb = getFirestore(app)
      clientStorage = getStorage(app)

      // Local testing only: `VITE_USE_FIREBASE_EMULATORS=1 npx nuxt dev` talks to the
      // Firebase emulators on localhost instead of the live project. import.meta.dev
      // is false in `nuxt generate`, so this block is removed from the deployed site.
      if (import.meta.dev && import.meta.env.VITE_USE_FIREBASE_EMULATORS === '1') {
        connectAuthEmulator(clientAuth, 'http://127.0.0.1:9099', { disableWarnings: true })
        connectFirestoreEmulator(clientDb, '127.0.0.1', 8181)
        connectStorageEmulator(clientStorage, '127.0.0.1', 9199)
      }

      clientFirebaseInitialized = true

    } catch (error) {
      console.error('❌ Client Firebase initialization failed:', error)
    }
  }

  return {
    db: clientDb,
    auth: clientAuth,
    storage: clientStorage
  }
}