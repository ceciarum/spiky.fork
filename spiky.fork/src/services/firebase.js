import { initializeApp } from 'firebase/app'
import { collection, connectFirestoreEmulator, getDocs, getFirestore } from 'firebase/firestore/lite'
import { byOrder, emulated } from '../utils/content.js'

const projectId = 'cecia-94337'
let ready

async function config() {
  if (emulated) return { apiKey: 'demo-key', projectId: 'demo-cecia', authDomain: 'localhost' }
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY
  if (apiKey) return {
    projectId, apiKey, appId: '1:338647007845:web:6b15a54a959ebb10fb3c8c',
    authDomain: projectId + '.firebaseapp.com',
  }
  const response = await fetch('/__/firebase/init.json')
  const options = await response.json()
  if (!response.ok || options.projectId !== projectId || !options.apiKey) throw new Error('Firebase config')
  return options
}

export function firebaseClient() {
  return ready ??= config().then(options => {
    const app = initializeApp(options)
    const db = getFirestore(app)
    if (emulated) connectFirestoreEmulator(db, '127.0.0.1', 8080)
    return { app, db }
  })
}

export async function readItems(path) {
  const { db } = await firebaseClient()
  const snapshot = await getDocs(collection(db, path))
  return snapshot.docs.map(item => ({ ...item.data(), id: item.id })).sort(byOrder)
}
