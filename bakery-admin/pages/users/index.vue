<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-6">
        <h1 class="text-3xl font-bold text-gray-900">Users &amp; Roles</h1>
        <p class="mt-2 text-gray-600">Choose who can use the admin panel and what they can change.</p>
      </div>

      <!-- What each role can do -->
      <div class="grid gap-4 md:grid-cols-2 mb-6">
        <div class="bg-white rounded-lg border p-4">
          <h2 class="font-semibold text-gray-900">Super admin</h2>
          <p class="text-sm text-gray-600 mt-1">Everything: news, bakery items, types, branches, and this page (add or remove users).</p>
        </div>
        <div class="bg-white rounded-lg border p-4">
          <h2 class="font-semibold text-gray-900">Editor</h2>
          <p class="text-sm text-gray-600 mt-1">News, bakery items and bakery types. Cannot change branches or users.</p>
        </div>
      </div>

      <!-- Add user -->
      <form class="bg-white rounded-lg border p-4 mb-6" @submit.prevent="addUser">
        <h2 class="font-semibold text-gray-900 mb-3">Add a user</h2>
        <div class="flex flex-col sm:flex-row gap-3">
          <input
            v-model.trim="newEmail"
            type="email"
            required
            placeholder="name@example.com"
            autocomplete="off"
            class="flex-1 border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select v-model="newRole" class="border rounded-md px-3 py-2">
            <option v-for="(label, key) in ROLES" :key="key" :value="key">{{ label }}</option>
          </select>
          <button
            type="submit"
            :disabled="saving"
            class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2 rounded-md font-medium"
          >
            Add
          </button>
        </div>
        <p class="text-xs text-gray-500 mt-3">
          This gives the person a role. They also need a login: in the Firebase console open
          Authentication → Users → Add user with the same email, then click
          <strong>Send password email</strong> below so they choose their own password.
        </p>
      </form>

      <div v-if="message" class="mb-4 px-4 py-3 rounded border" :class="messageError ? 'bg-red-50 border-red-300 text-red-700' : 'bg-green-50 border-green-300 text-green-700'">
        {{ message }}
      </div>

      <!-- User list -->
      <div class="bg-white rounded-lg border overflow-hidden">
        <div v-if="loading" class="p-6 text-gray-500">Loading…</div>
        <div v-else class="overflow-x-auto">
          <table class="min-w-full text-sm">
            <thead class="bg-gray-50 text-left text-gray-600">
              <tr>
                <th class="px-4 py-3 font-medium">Email</th>
                <th class="px-4 py-3 font-medium">Role</th>
                <th class="px-4 py-3 font-medium">Added by</th>
                <th class="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr>
                <td class="px-4 py-3 font-medium text-gray-900">{{ OWNER_EMAIL }}</td>
                <td class="px-4 py-3">Super admin <span class="text-xs text-gray-500">(owner, fixed)</span></td>
                <td class="px-4 py-3 text-gray-500">—</td>
                <td class="px-4 py-3"></td>
              </tr>
              <tr v-for="u in users" :key="u.id">
                <td class="px-4 py-3 text-gray-900">{{ u.email }}</td>
                <td class="px-4 py-3">
                  <select
                    :value="u.role"
                    :disabled="saving || u.email === myEmail"
                    class="border rounded px-2 py-1"
                    @change="changeRole(u, $event.target.value)"
                  >
                    <option v-for="(label, key) in ROLES" :key="key" :value="key">{{ label }}</option>
                  </select>
                </td>
                <td class="px-4 py-3 text-gray-500">{{ u.createdBy || '—' }}</td>
                <td class="px-4 py-3 text-right whitespace-nowrap">
                  <button type="button" class="text-blue-600 hover:underline mr-4" :disabled="saving" @click="sendPasswordEmail(u)">
                    Send password email
                  </button>
                  <button
                    v-if="u.email !== myEmail"
                    type="button"
                    class="text-red-600 hover:underline"
                    :disabled="saving"
                    @click="removeUser(u)"
                  >
                    Remove
                  </button>
                </td>
              </tr>
              <tr v-if="users.length === 0">
                <td colspan="4" class="px-4 py-6 text-center text-gray-500">No other users yet.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore'
import { sendPasswordResetEmail } from 'firebase/auth'
import { OWNER_EMAIL, ROLES } from '~/composables/useAdminAuth'

useSeoMeta({ title: 'Users & Roles - Bakery Admin' })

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
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return say('Please enter a valid email.', true)
  if (email === OWNER_EMAIL) return say('The owner is always super admin.', true)
  if (users.value.some((u) => u.email === email)) return say('That user is already in the list. Change their role below.', true)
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
  if (!confirm(`Remove admin access for ${u.email}?`)) return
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
