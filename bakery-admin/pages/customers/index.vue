<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Our Customers</h1>
        <p class="page-subtitle">Partner logos shown in the "Our Customers" carousel on the website (Home, About, Whole Bread).</p>
      </div>
      <button type="button" class="btn-primary shrink-0 whitespace-nowrap" @click="openForm()">
        <i class="mdi mdi-plus text-lg" aria-hidden="true"></i>
        Add customer
      </button>
    </div>

    <div aria-live="polite">
      <p v-if="message" class="mb-4" :class="messageError ? 'alert-error' : 'alert-success'">
        <i :class="['mdi', messageError ? 'mdi-alert-circle-outline' : 'mdi-check-circle-outline', 'text-lg']" aria-hidden="true"></i>
        <span>{{ message }}</span>
      </p>
    </div>

    <!-- Empty: offer to import the partners the site shows today -->
    <div v-if="!loading && !customers.length" class="card text-center py-10">
      <span class="icon-chip mb-3" aria-hidden="true"><i class="mdi mdi-handshake-outline"></i></span>
      <h2 class="section-title">No customers saved yet</h2>
      <p class="text-gray-600 mt-1 max-w-md mx-auto">
        The website currently shows its built-in partners (Kafepa' and Treekoff). Import them to edit them here, or add your own.
      </p>
      <div class="mt-5 flex flex-wrap justify-center gap-3">
        <button type="button" class="btn-primary" :disabled="saving" @click="importDefaults">
          <i class="mdi mdi-download-outline text-lg" aria-hidden="true"></i>
          Import current partners
        </button>
        <button type="button" class="btn-secondary" @click="openForm()">Add a new one</button>
      </div>
    </div>

    <!-- List -->
    <div v-else class="table-wrap">
      <div v-if="loading" class="p-6 space-y-3" aria-label="Loading">
        <div v-for="i in 3" :key="i" class="h-14 animate-pulse rounded bg-cream-100"></div>
      </div>
      <div v-else class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th scope="col" class="w-20">Logo</th>
              <th scope="col">Name</th>
              <th scope="col" class="hidden 2xl:table-cell">Website</th>
              <th scope="col" class="w-24">Order</th>
              <th scope="col" class="w-28">Shown</th>
              <th scope="col" class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in customers" :key="c.id">
              <td>
                <img v-if="isUrl(c.logoUrl)" :src="c.logoUrl" :alt="c.name" class="h-12 w-16 rounded-lg bg-white object-contain p-1 ring-1 ring-cream-300" />
                <span v-else class="flex h-12 w-16 items-center justify-center rounded-lg bg-cream-100 text-gray-400"><i class="mdi mdi-image-off-outline text-xl" aria-hidden="true"></i></span>
              </td>
              <td class="font-medium text-gray-900">{{ c.name }}</td>
              <td class="hidden 2xl:table-cell max-w-[16rem] truncate">
                <a v-if="isUrl(c.link)" :href="c.link" target="_blank" rel="noopener noreferrer" class="text-primary-800 hover:underline">{{ c.link }}</a>
                <span v-else-if="c.link" class="text-red-700">{{ c.link }} (not a web link, not used)</span>
                <span v-else class="text-gray-400">—</span>
              </td>
              <td class="num">{{ c.order ?? '—' }}</td>
              <td>
                <span :class="c.isActive !== false ? 'badge-success' : 'badge-neutral'">{{ c.isActive !== false ? 'Shown' : 'Hidden' }}</span>
              </td>
              <td class="text-right whitespace-nowrap">
                <template v-if="pendingDelete === c.id">
                  <span class="mr-2 text-sm text-gray-700">Delete?</span>
                  <button type="button" class="btn-danger-solid btn-sm" :disabled="saving" @click="remove(c)">Yes, delete</button>
                  <button type="button" class="btn-ghost btn-sm" @click="pendingDelete = null">Cancel</button>
                </template>
                <template v-else>
                  <button type="button" class="btn-ghost btn-sm" :disabled="saving" @click="toggleActive(c)">
                    <i :class="['mdi', c.isActive !== false ? 'mdi-eye-off-outline' : 'mdi-eye-outline', 'text-lg']" aria-hidden="true"></i>
                    {{ c.isActive !== false ? 'Hide' : 'Show' }}
                  </button>
                  <button type="button" class="btn-secondary btn-sm ml-1" @click="openForm(c)">
                    <i class="mdi mdi-pencil-outline text-lg" aria-hidden="true"></i>
                    Edit
                  </button>
                  <button type="button" class="btn-danger btn-sm ml-1" @click="pendingDelete = c.id">
                    <i class="mdi mdi-delete-outline text-lg" aria-hidden="true"></i>
                    Delete
                  </button>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add / edit form -->
    <div v-if="formOpen" class="fixed inset-0 z-modal flex items-center justify-center bg-gray-900/50 p-4" @click.self="closeForm">
      <form class="card w-full max-w-lg space-y-4" novalidate role="dialog" aria-modal="true" aria-labelledby="customer-form-title" @submit.prevent="save">
        <div class="flex items-start justify-between">
          <h2 id="customer-form-title" class="section-title">{{ form.id ? 'Edit customer' : 'Add customer' }}</h2>
          <button type="button" class="btn-ghost btn-sm -mr-2 -mt-2" aria-label="Close" @click="closeForm"><i class="mdi mdi-close text-xl" aria-hidden="true"></i></button>
        </div>

        <div>
          <label for="c-name" class="form-label">Name <span class="text-danger">*</span></label>
          <input id="c-name" v-model.trim="form.name" class="form-input" required :aria-invalid="errors.name ? 'true' : undefined" />
          <p v-if="errors.name" class="form-error">{{ errors.name }}</p>
        </div>

        <div>
          <label for="c-logo" class="form-label">Logo image URL <span class="text-danger">*</span></label>
          <input id="c-logo" v-model.trim="form.logoUrl" type="url" class="form-input" placeholder="https://…" :aria-invalid="errors.logoUrl ? 'true' : undefined" @blur="normaliseLogo" />
          <p v-if="errors.logoUrl" class="form-error">{{ errors.logoUrl }}</p>
          <p v-else class="form-help">Paste an image link (imgur, Google Drive share link, or bakery-house.org/images/…). Every logo is shown fitted in the same box on the website, so any shape works.</p>
          <img v-if="form.logoUrl" :src="form.logoUrl" alt="Logo preview" class="mt-3 h-32 w-full rounded-lg bg-white object-contain p-3 ring-1 ring-cream-300" />
        </div>

        <div>
          <label for="c-link" class="form-label">Website or Facebook link</label>
          <input id="c-link" v-model.trim="form.link" type="url" class="form-input" placeholder="https://…" :aria-invalid="errors.link ? 'true' : undefined" />
          <p v-if="errors.link" class="form-error">{{ errors.link }}</p>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label for="c-order" class="form-label">Order</label>
            <input id="c-order" v-model.number="form.order" type="number" min="0" step="1" class="form-input" />
            <p class="form-help">Lower numbers show first.</p>
          </div>
          <div class="flex items-center gap-2 pt-7">
            <input id="c-active" v-model="form.isActive" type="checkbox" class="form-check" />
            <label for="c-active" class="text-sm font-medium text-gray-700">Show on website</label>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button type="button" class="btn-secondary" @click="closeForm">Cancel</button>
          <button type="submit" class="btn-primary" :disabled="saving">
            <i v-if="saving" class="mdi mdi-loading mdi-spin text-lg" aria-hidden="true"></i>
            {{ saving ? 'Saving…' : 'Save' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { addDoc, collection, deleteDoc, doc, getDocs, updateDoc } from 'firebase/firestore'

useSeoMeta({ title: 'Our Customers - BakeryHouse Admin' })

const { db, auth } = useClientFirebase()
const { convertGoogleDriveUrl } = useGoogleDrive()

// The partners the website shows when nothing is saved yet (same as bakery-public).
const DEFAULTS = [
  { name: "Kafepa'", logoUrl: 'https://bakery-house.org/images/customers/kafepa.jpg', link: 'https://www.facebook.com/share/17eGRPxhBW/?mibextid=wwXIfr', order: 1, isActive: true },
  { name: 'Treekoff', logoUrl: 'https://bakery-house.org/images/customers/treekoff.png', link: 'https://treekoff.coffee/', order: 2, isActive: true }
]

const customers = ref([])
const loading = ref(true)
const saving = ref(false)
const message = ref('')
const messageError = ref(false)
const pendingDelete = ref(null)
const formOpen = ref(false)
const form = reactive({ id: null, name: '', logoUrl: '', link: '', order: 1, isActive: true })
const errors = reactive({ name: '', logoUrl: '', link: '' })

const me = () => auth?.currentUser?.email || null
const say = (text, isError = false) => {
  message.value = text
  messageError.value = isError
}

const load = async () => {
  loading.value = true
  try {
    const snap = await getDocs(collection(db, 'customers'))
    customers.value = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || String(a.name).localeCompare(String(b.name)))
  } catch (e) {
    console.error('Failed to load customers:', e)
    say('Could not load customers. Check your connection and refresh.', true)
  } finally {
    loading.value = false
  }
}

const openForm = (c = null) => {
  Object.assign(errors, { name: '', logoUrl: '', link: '' })
  Object.assign(form, c
    ? { id: c.id, name: c.name || '', logoUrl: c.logoUrl || '', link: c.link || '', order: c.order ?? 1, isActive: c.isActive !== false }
    : { id: null, name: '', logoUrl: '', link: '', order: (customers.value.at(-1)?.order ?? 0) + 1, isActive: true })
  formOpen.value = true
}
const closeForm = () => { formOpen.value = false }

const normaliseLogo = () => {
  if (form.logoUrl && form.logoUrl.includes('drive.google.com')) form.logoUrl = convertGoogleDriveUrl(form.logoUrl)
}

const isUrl = (v) => /^https?:\/\/\S+$/i.test(v)

const save = async () => {
  normaliseLogo()
  errors.name = form.name ? '' : 'Enter the customer name.'
  errors.logoUrl = !form.logoUrl ? 'Add a logo image link.' : isUrl(form.logoUrl) ? '' : 'Use a full link starting with https://'
  errors.link = !form.link || isUrl(form.link) ? '' : 'Use a full link starting with https://'
  if (errors.name || errors.logoUrl || errors.link) return

  saving.value = true
  const data = {
    name: form.name,
    logoUrl: form.logoUrl,
    link: form.link || '',
    order: Number.isFinite(form.order) ? form.order : 1,
    isActive: !!form.isActive,
    updatedAt: new Date(),
    updatedBy: me()
  }
  try {
    if (form.id) await updateDoc(doc(db, 'customers', form.id), data)
    else await addDoc(collection(db, 'customers'), { ...data, createdAt: new Date(), createdBy: me() })
    say(`Saved ${form.name}. The website shows the change on the next page load.`)
    formOpen.value = false
    await load()
  } catch (e) {
    console.error('Failed to save customer:', e)
    say('Could not save. You may not have permission, or the connection dropped.', true)
  } finally {
    saving.value = false
  }
}

const toggleActive = async (c) => {
  saving.value = true
  try {
    await updateDoc(doc(db, 'customers', c.id), { isActive: c.isActive === false, updatedAt: new Date(), updatedBy: me() })
    await load()
  } catch (e) {
    console.error(e)
    say('Could not change visibility.', true)
  } finally {
    saving.value = false
  }
}

const remove = async (c) => {
  pendingDelete.value = null
  saving.value = true
  try {
    await deleteDoc(doc(db, 'customers', c.id))
    say(`Deleted ${c.name}.`)
    await load()
  } catch (e) {
    console.error(e)
    say('Could not delete.', true)
  } finally {
    saving.value = false
  }
}

const importDefaults = async () => {
  saving.value = true
  try {
    for (const d of DEFAULTS) {
      await addDoc(collection(db, 'customers'), { ...d, createdAt: new Date(), createdBy: me(), updatedAt: new Date(), updatedBy: me() })
    }
    say('Imported Kafepa\' and Treekoff. You can now edit them.')
    await load()
  } catch (e) {
    console.error(e)
    say('Could not import. You may not have permission.', true)
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>
