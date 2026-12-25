// "Our customers" partner logos, edited in the admin (Firestore `customers`).
// Shows active entries sorted by `order`. Falls back to the built-in partners
// when nothing is saved yet or Firestore can't be reached, so the section is
// never empty.
import { collection, getDocs } from 'firebase/firestore'
import KafepaLogo from "~/assets/images/logo/kafepa-800.webp"
import TreekoffLogo from "~/assets/images/logo/treekoff-800.webp"

const DEFAULT_CUSTOMERS = [
  { id: 'kafepa', name: "Kafepa'", logoUrl: KafepaLogo, link: 'https://www.facebook.com/share/17eGRPxhBW/?mibextid=wwXIfr', order: 1 },
  { id: 'treekoff', name: 'Treekoff', logoUrl: TreekoffLogo, link: 'https://treekoff.coffee/', order: 2 }
]

const isWebUrl = (v) => typeof v === 'string' && /^https?:\/\/\S+$/i.test(v)

export const useCustomers = () => {
  const customers = useState('customers', () => DEFAULT_CUSTOMERS)
  const loaded = useState('customersLoaded', () => false)

  const load = async () => {
    if (!import.meta.client || loaded.value) return
    loaded.value = true
    try {
      const { db } = useClientFirebase()
      if (!db) return
      const snap = await getDocs(collection(db, 'customers'))
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        // Only real web addresses are used as links or images: a saved
        // "javascript:" link must never become a clickable href.
        .map((c) => ({ ...c, link: isWebUrl(c.link) ? c.link : '' }))
        .filter((c) => c.isActive !== false && c.name && isWebUrl(c.logoUrl))
        .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || String(a.name).localeCompare(String(b.name)))
      if (list.length) customers.value = list
    } catch (err) {
      // Keep the built-in partners (e.g. rules not published yet, offline).
      console.warn('Customers: using built-in list', err?.code || err)
    }
  }

  return { customers, load }
}
