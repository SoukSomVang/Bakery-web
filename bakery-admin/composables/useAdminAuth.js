import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'

// Must match the owner email in firestore.rules / storage.rules.
export const OWNER_EMAIL = 'bakeryhousebk@gmail.com'

export const ROLES = {
  super_admin: 'Super admin',
  editor: 'Editor'
}

// Which roles may open which pages. The rules enforce the same split on the
// data itself; this only hides what a role cannot use.
const EDITOR_PATHS = ['/', '/news', '/bakery-items', '/bakery-types', '/customers']

export const canAccessPath = (role, path) => {
  if (role === 'super_admin') return true
  if (role === 'editor') {
    return EDITOR_PATHS.some((p) => (p === '/' ? path === '/' : path === p || path.startsWith(p + '/')))
  }
  return false
}

let authReady = null

export const useAdminAuth = () => {
  const user = useState('adminUser', () => null)
  const { auth, db } = useClientFirebase()

  // Role from adminUsers/{email}; the owner is always super admin.
  // Returns { role } on success (role null = not an admin) or { error: true }
  // when the lookup itself failed (offline, timeout), so a network blip is
  // never mistaken for "no access".
  const loadRole = async (email) => {
    const key = (email || '').toLowerCase()
    if (key === OWNER_EMAIL) return { role: 'super_admin' }
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const snap = await getDoc(doc(db, 'adminUsers', key))
        const role = snap.exists() ? snap.data().role : null
        return { role: ROLES[role] ? role : null }
      } catch (e) {
        if (e?.code === 'permission-denied') return { role: null }
        if (attempt === 1) return { error: true }
      }
    }
  }

  const setUser = async (u) => {
    if (!u) {
      user.value = null
      return
    }
    const { role = null, error = false } = await loadRole(u.email)
    user.value = { uid: u.uid, email: u.email, role, roleError: error }
  }

  const refreshRole = async () => {
    if (user.value) await setUser(auth.currentUser)
  }

  // Firebase restores the saved session asynchronously; wait for it once so a
  // page refresh does not bounce a logged-in admin to the login screen.
  const waitForAuth = () => {
    if (!authReady) {
      authReady = new Promise((resolve) => {
        onAuthStateChanged(auth, async (u) => {
          await setUser(u)
          resolve()
        })
      })
    }
    return authReady
  }

  const login = async (email, password) => {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    await setUser(cred.user)
    if (user.value?.roleError) {
      await signOut(auth)
      user.value = null
      const err = new Error('Role check failed')
      err.code = 'admin/role-check-failed'
      throw err
    }
    if (!user.value?.role) {
      // A valid Firebase account without an admin role gets no access.
      await signOut(auth)
      user.value = null
      const err = new Error('No admin access')
      err.code = 'admin/no-role'
      throw err
    }
  }

  const logout = async () => {
    await signOut(auth)
    user.value = null
  }

  const isSuperAdmin = computed(() => user.value?.role === 'super_admin')
  const can = (path) => canAccessPath(user.value?.role, path)

  return { user, isSuperAdmin, can, waitForAuth, refreshRole, login, logout }
}
