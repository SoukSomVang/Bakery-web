// Care information for a bakery item (shelf life, reheating, storage, display,
// precautions), shared by the product catalog, its quick view and the manual so
// all three show the same labels and icons.
//
// Icons are Material Symbols Rounded names rendered by <AppIcon>; the font
// subset is loaded in assets/css/fonts.css (add a new name there too).
// `slash: true` marks "avoid / cannot" so every negative looks the same.

export const careIcons = {
  reheat: 'microwave',
  time: 'timer',
  fridge: 'kitchen',
  cold: 'ac_unit',
  box: 'inventory_2',
  airtight: 'air',
  cakeCase: 'cake',
  bakeryCase: 'bakery_dining',
  dome: 'room_service',
  moisture: 'water_drop',
  sun: 'light_mode',
  temperature: 'device_thermostat',
  care: 'back_hand'
}

const STORAGE = [
  { key: 'store_in_refrigerator', icon: careIcons.fridge, label: 'manual.legend.storage.refrigerator' },
  { key: 'store_at_cold_temperature', icon: careIcons.cold, label: 'manual.legend.storage.coldTemperature' },
  { key: 'store_in_box', icon: careIcons.box, label: 'manual.legend.storage.storeInBox' },
  { key: 'keep_airtight', icon: careIcons.airtight, slash: true, label: 'manual.legend.storage.keepAirtight' },
  { key: 'store_in_cake_display_case', icon: careIcons.cakeCase, label: 'manual.legend.storage.cakeDisplayCase' }
]
const DISPLAY = [
  { key: 'arrange_in_bakery_display_case', icon: careIcons.bakeryCase, label: 'manual.legend.display.bakeryCase' },
  { key: 'arrange_in_cake_display_case', icon: careIcons.cakeCase, label: 'manual.legend.display.cakeCase' },
  { key: 'arrange_in_glass_dome', icon: careIcons.dome, label: 'manual.legend.display.glassDome' }
]

const has = (list, value) => Array.isArray(list) && list.includes(value)

export const useCareInfo = () => {
  const { t } = useTranslation()

  // "5–7 min" from the item's own times: smaller number first, one number when
  // only one is set or both match, and nothing when none is set (no made-up
  // default).
  const reheatTime = (item) => {
    const times = [item?.reheat_time_min, item?.reheat_time_max]
      .map(Number)
      .filter((n) => Number.isFinite(n) && n > 0)
      .sort((a, b) => a - b)
    if (!times.length) return ''
    const [lo, hi = lo] = times
    return `${lo === hi ? lo : `${lo}–${hi}`} ${t('manual.minutes')}`
  }

  const shelfLife = (item) => Number(item?.shelf_life_days ?? item?.shelfLife) || null

  const reheat = (item) =>
    item?.can_reheat
      ? {
          ok: true,
          icon: careIcons.reheat,
          slash: false,
          label: t('manual.legend.reheat.canReheat'),
          temperature: item.reheat_temperature ? `${item.reheat_temperature}°C` : '',
          time: reheatTime(item)
        }
      : { ok: false, icon: careIcons.reheat, slash: true, label: t('manual.legend.reheat.cannotReheat') }

  const pick = (list, item, field) =>
    list.filter((s) => has(item?.[field], s.key)).map((s) => ({ key: s.key, icon: s.icon, slash: !!s.slash, label: t(s.label) }))

  const storageOf = (item) => pick(STORAGE, item, 'storage_methods')
  const displayOf = (item) => pick(DISPLAY, item, 'display_methods')

  const precautionsOf = (item) => [
    ...(item?.avoid_moisture ? [{ key: 'moisture', icon: careIcons.moisture, slash: true, label: t('manual.legend.precautions.avoidMoisture') }] : []),
    ...(item?.avoid_sunlight ? [{ key: 'sun', icon: careIcons.sun, slash: true, label: t('manual.legend.precautions.avoidSunlight') }] : []),
    ...(item?.temperature_sensitive ? [{ key: 'temp', icon: careIcons.temperature, slash: false, label: t('manual.legend.precautions.temperatureSensitive') }] : []),
    { key: 'care', icon: careIcons.care, slash: false, label: t('manual.legend.precautions.handleWithCare') }
  ]

  // Up to three short facts for a product card.
  const highlights = (item) => {
    const out = []
    const days = shelfLife(item)
    if (days) out.push({ key: 'shelf', icon: careIcons.time, slash: false, label: t('catalog.keepsDays', { n: days }) })
    if (item?.can_reheat) out.push({ key: 'reheat', icon: careIcons.reheat, slash: false, label: t('catalog.canReheat') })
    if (item?.temperature_sensitive || has(item?.storage_methods, 'store_in_refrigerator'))
      out.push({ key: 'cool', icon: careIcons.fridge, slash: false, label: t('catalog.keepCool') })
    return out.slice(0, 3)
  }

  return { shelfLife, reheat, storageOf, displayOf, precautionsOf, highlights }
}
