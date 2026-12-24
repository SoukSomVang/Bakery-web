<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Users &amp; Roles</h1>
        <p class="page-subtitle">Choose who can use the admin panel and what they can change.</p>
      </div>
    </div>

    <!-- What each role can do -->
    <div class="grid gap-4 md:grid-cols-2 mb-6">
      <div class="card flex gap-4">
        <span class="icon-chip shrink-0" aria-hidden="true"><i class="mdi mdi-shield-crown-outline"></i></span>
        <div>
          <h2 class="section-title">Super admin</h2>
          <p class="text-sm text-gray-600 mt-1">Everything: news, bakery items, types, branches, and this page (add or remove users).</p>
        </div>
      </div>
      <div class="card flex gap-4">
        <span class="icon-chip shrink-0" aria-hidden="true"><i class="mdi mdi-pencil-outline"></i></span>
        <div>
          <h2 class="section-title">Editor</h2>
          <p class="text-sm text-gray-600 mt-1">News, bakery items, bakery types and customers. Cannot change branches or users.</p>
        </div>
      </div>
    </div>

    <!-- Add user -->
    <form class="card mb-6" novalidate @submit.prevent="addUser">
      <h2 class="section-title mb-4">Add a user</h2>
      <div class="grid gap-4 sm:grid-cols-[1fr_12rem_auto] sm:items-end">
        <div>
          <label for="new-email" class="form-label">Email</label>
          <input
            id="new-email"
            v-model.trim="newEmail"
            type="email"
            required
            placeholder="name@example.com"
            autocomplete="off"
            class="form-input"
            :aria-invalid="emailError ? 'true' : undefined"
            aria-describedby="new-email-help"
          />
        </div>
        <div>
          <label for="new-role" class="form-label">Role</label>
          <select id="new-role" v-model="newRole" class="form-select">
            <option v-for="(label, key) in ROLES" :key="key" :value="key">{{ label }}</option>
          </select>
        </div>
        <button type="submit" :disabled="saving" class="btn-primary">
          <i class="mdi mdi-account-plus-outline text-lg" aria-hidden="true"></i>
          Add user
        </button>
      </div>
      <p v-if="emailError" class="form-error" role="alert">{{ emailError }}</p>
      <p id="new-email-help" class="form-help">
        This gives the person a role. They also need a login: in the Firebase console open
        Authentication → Users → Add user with the same email, then click
        <strong>Password email</strong> below so they choose their own password.
      </p>
    </form>

    <div aria-live="polite">
      <p v-if="message" class="mb-4" :class="messageError ? 'alert-error' : 'alert-success'">
        <i :class="['mdi', messageError ? 'mdi-alert-circle-outline' : 'mdi-check-circle-outline', 'text-lg']" aria-hidden="true"></i>
        <span>{{ message }}</span>
      </p>
    </div>

    <!-- User list -->
    <div class="table-wrap">
      <div v-if="loading" class="p-6 space-y-3" aria-label="Loading users">
        <div v-for="i in 3" :key="i" class="h-10 animate-pulse rounded bg-gray-100"></div>
      </div>
      <div v-else class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th scope="col">Email</th>
              <th scope="col">Role</th>
              <th scope="col" class="hidden xl:table-cell">Added by</th>
              <th scope="col" class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="font-medium text-gray-900">{{ OWNER_EMAIL }}</td>
              <td><span class="badge-primary">Super admin</span> <span class="text-xs text-gray-500">owner, fixed</span></td>
              <td class="hidden xl:table-cell text-gray-500">—</td>
              <td></td>
            </tr>
            <tr v-for="u in users" :key="u.id">
              <td class="text-gray-900">{{ u.email }}</td>
              <td>
                <label :for="`role-${u.id}`" class="sr-only">Role for {{ u.email }}</label>
                <select
                  :id="`role-${u.id}`"
                  :value="u.role"
                  :disabled="saving || u.email === myEmail"
                  class="form-select min-h-[36px] py-1 w-40"
                  @change="changeRole(u, $event.target.value)"
                >
                  <option v-for="(label, key) in ROLES" :key="key" :value="key">{{ label }}</option>
                </select>
              </td>
              <td class="hidden xl:table-cell text-gray-500">{{ u.createdBy || '—' }}</td>
              <td class="text-right whitespace-nowrap">
                <template v-if="pendingRemove === u.id">
                  <span class="mr-2 text-sm text-gray-700">Remove access?</span>
                  <button type="button" class="btn-danger-solid btn-sm" :disabled="saving" @click="removeUser(u)">Yes, remove</button>
                  <button type="button" class="btn-ghost btn-sm" @click="pendingRemove = null">Cancel</button>
                </template>
                <template v-else>
                  <button type="button" class="btn-ghost btn-sm" :disabled="saving" @click="sendPasswordEmail(u)">
                    <i class="mdi mdi-email-outline text-lg" aria-hidden="true"></i>
                    Password email
                  </button>
                  <button
                    v-if="u.email !== myEmail"
                    type="button"
                    class="btn-danger btn-sm ml-2"
                    :disabled="saving"
                    @click="pendingRemove = u.id"
                  >
                    <i class="mdi mdi-account-remove-outline text-lg" aria-hidden="true"></i>
                    Remove
                  </button>
                </template>
              </td>
            </tr>
            <tr v-if="users.length === 0">
              <td colspan="4" class="py-8 text-center text-gray-500">No other users yet. Add one above.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore'
import { sendPasswordResetEmail } from 'firebase/auth'
import { OWNER_EMAIL, ROLES } from '~/composables/useAdminAuth'

useSeoMeta({ title: 'Users & Roles - BakeryHouse Admin' })

const { db, auth } = useClientFirebase()
const { user } = useAdminAuth()
const myEmail = computed(() => (user.value?.email || '').toLowerCase())

const users = ref([])
const loading = ref(true)
const saving = ref(false)
const newEmail = ref('')
const newRole = ref('editor')
const message = ref('')
const messageError = ref(false)
const emailError = ref('')
const pendingRemove = ref(null)

const say = (text, isError = false) => {
  message.value = text
  messageError.value = isError
}

const load = async () => {
  loading.value = true
  try {
    const snap = await getDocs(collection(db, 'adminUsers'))
    users.value = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((u) => u.email !== OWNER_EMAIL)
      .sort((a, b) => a.email.localeCompare(b.email))
  } catch (e) {
    console.error('Failed to load admin users:', e)
    say('Could not load users.', true)
  } finally {
    loading.value = false
  }
}

const save = async (email, role, isNew) => {
  const data = { email, role, updatedAt: new Date(), updatedBy: myEmail.value }
  if (isNew) Object.assign(data, { createdAt: new Date(), createdBy: myEmail.value })
  await setDoc(doc(db, 'adminUsers', email), data, { merge: true })
}

const addUser = async () => {
  const email = newEmail.value.toLowerCase()
  emailError.value = ''
  message.value = ''
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return (emailError.value = 'Enter an email like name@example.com.')
  if (email === OWNER_EMAIL) return (emailError.value = 'The owner is always super admin.')
  if (users.value.some((u) => u.email === email)) return (emailError.value = 'That user is already in the list. Change their role below.')
  const role = newRole.value
  saving.value = true
  try {
    await save(email, role, true)
    newEmail.value = ''
    newRole.value = 'editor'
    say(`Added ${email} as ${ROLES[role]}. Remember to create their login in the Firebase console.`)
    await load()
  } catch (e) {
    console.error('Failed to add user:', e)
    say('Could not add the user.', true)
  } finally {
    saving.value = false
  }
}

const changeRole = async (u, role) => {
  saving.value = true
  try {
    await save(u.email, role, false)
    say(`${u.email} is now ${ROLES[role]}.`)
    await load()
  } catch (e) {
    console.error('Failed to change role:', e)
    say('Could not change the role.', true)
  } finally {
    saving.value = false
  }
}

const removeUser = async (u) => {
  pendingRemove.value = null
  saving.value = true
  try {
    await deleteDoc(doc(db, 'adminUsers', u.email))
    say(`Removed ${u.email}. Their login still exists but can no longer use the admin; delete it in the Firebase console if needed.`)
    await load()
  } catch (e) {
    console.error('Failed to remove user:', e)
    say('Could not remove the user.', true)
  } finally {
    saving.value = false
  }
}

const sendPasswordEmail = async (u) => {
  saving.value = true
  try {
    await sendPasswordResetEmail(auth, u.email)
    say(`If ${u.email} has a login, a password email is on its way.`)
  } catch (e) {
    console.error('Failed to send password email:', e)
    say('Could not send the email. Check that their login exists in the Firebase console.', true)
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>
