import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'

let authReady = null

export const useAdminAuth = () => {
  const user = useState('adminUser', () => null)
  const { auth } = useClientFirebase()

  // Firebase restores the saved session asynchronously; wait for it once so a
  // page refresh does not bounce a logged-in admin to the login screen.
  const waitForAuth = () => {
    if (!authReady) {
      authReady = new Promise((resolve) => {
        onAuthStateChanged(auth, (u) => {
          user.value = u ? { uid: u.uid, email: u.email } : null
          resolve()
        })
      })
    }
    return authReady
  }

  const login = async (email, password) => {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    user.value = { uid: cred.user.uid, email: cred.user.email }
  }

  const logout = async () => {
    await signOut(auth)
    user.value = null
  }

  return { user, waitForAuth, login, logout }
}
