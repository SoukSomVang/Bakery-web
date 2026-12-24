import { toMillis } from '../../shared-configs/sort-utils.js'

// Keyword search + filters + sort for admin lists (news, items, types, branches).
//
//   const { search, sort, filters, results, activeCount, reset } = useListControls(
//     () => bakeryStore.news,
//     {
//       searchFields: ['title', 'titleEn', (n) => (n.tags || []).join(' ')],
//       filters: { status: (n, v) => (v === 'published') === !!n.isPublished },
//       sorts: { newest: byDate('createdAt', 'desc'), name: byText('title') },
//       defaultSort: 'newest'
//     }
//   )
//
// Search matches every word typed, in any order, across all searchFields
// (case and accents ignored). An empty filter value ('') means "any".
const normalize = (v) =>
  String(v ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

export const byDate = (field, dir = 'desc', fallback = 'createdAt') => ({
  compare: (a, b) => {
    const da = toMillis(a?.[field]) || toMillis(a?.[fallback])
    const db = toMillis(b?.[field]) || toMillis(b?.[fallback])
    return dir === 'desc' ? db - da : da - db
  }
})

export const byText = (field, dir = 'asc') => ({
  compare: (a, b) => {
    const r = String(a?.[field] ?? '').localeCompare(String(b?.[field] ?? ''), undefined, { sensitivity: 'base', numeric: true })
    return dir === 'asc' ? r : -r
  }
})

export const byNumber = (field, dir = 'asc') => ({
  compare: (a, b) => {
    const na = Number(a?.[field])
    const nb = Number(b?.[field])
    // Missing numbers always go last.
    if (Number.isNaN(na) && Number.isNaN(nb)) return 0
    if (Number.isNaN(na)) return 1
    if (Number.isNaN(nb)) return -1
    return dir === 'asc' ? na - nb : nb - na
  }
})

export const useListControls = (source, { searchFields = [], filters = {}, sorts = {}, defaultSort } = {}) => {
  const initialSort = defaultSort || Object.keys(sorts)[0] || ''
  const search = ref('')
  const sort = ref(initialSort)
  const filterValues = reactive(Object.fromEntries(Object.keys(filters).map((k) => [k, ''])))

  const results = computed(() => {
    let list = [...(toValue(source) || [])]

    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean)
    if (terms.length) {
      list = list.filter((item) => {
        const haystack = normalize(
          searchFields.map((f) => (typeof f === 'function' ? f(item) : item?.[f])).join(' ')
        )
        return terms.every((t) => haystack.includes(t))
      })
    }

    for (const [key, test] of Object.entries(filters)) {
      const value = filterValues[key]
      if (value !== '' && value != null) list = list.filter((item) => test(item, value))
    }

    const sorter = sorts[sort.value]
    if (sorter) list.sort(sorter.compare)
    return list
  })

  const activeCount = computed(
    () => (search.value.trim() ? 1 : 0) + Object.values(filterValues).filter((v) => v !== '' && v != null).length
  )

  const reset = () => {
    search.value = ''
    for (const key of Object.keys(filterValues)) filterValues[key] = ''
    sort.value = initialSort
  }

  return { search, sort, filters: filterValues, results, activeCount, reset }
}
