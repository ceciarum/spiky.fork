import { browserSessionPersistence, connectAuthEmulator, initializeAuth, browserPopupRedirectResolver } from 'firebase/auth'
import { firebaseClient } from './firebase.js'
import { emulated } from '../utils/content.js'

let auth
export async function adminAuth() {
  const { app } = await firebaseClient()
  if (!auth) {
    auth = initializeAuth(app, {
      persistence: browserSessionPersistence,
      popupRedirectResolver: browserPopupRedirectResolver,
    })
    if (emulated) connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  }
  return auth
}
