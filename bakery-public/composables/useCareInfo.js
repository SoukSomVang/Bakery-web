// Care information for a bakery item (shelf life, reheating, storage, display,
// precautions), shared by the product catalog, its quick view and the manual so
// all three show the same labels and icons. Icons are imported so Vite bundles
// them (plain "/assets/..." paths are not served).
import oven from '~/assets/images/icons/oven.png'
import noHeat from '~/assets/images/icons/no-heat.png'
import clock from '~/assets/images/icons/clock.png'
import fridge from '~/assets/images/icons/fridge.png'
import temperature from '~/assets/images/icons/temperature.png'
import lunchBox from '~/assets/images/icons/lunch-box.png'
import airSensitive from '~/assets/images/icons/air-sensitive.png'
import cakeCase from '~/assets/images/icons/cake-case.jpg'
import bakeryCase from '~/assets/images/icons/bakery-case.jpg'
import cover from '~/assets/images/icons/cover.png'
import warning from '~/assets/images/icons/warning.png'
import drop from '~/assets/images/icons/drop.png'
import sun from '~/assets/images/icons/sun.png'
import humidity from '~/assets/images/icons/humidity-sensor.png'

export const careIcons = { oven, noHeat, clock, fridge, temperature, lunchBox, airSensitive, cakeCase, bakeryCase, cover, warning, drop, sun, humidity }

const STORAGE = [
  { key: 'store_in_refrigerator', icon: fridge, label: 'manual.legend.storage.refrigerator' },
  { key: 'store_at_cold_temperature', icon: temperature, label: 'manual.legend.storage.coldTemperature' },
  { key: 'store_in_box', icon: lunchBox, label: 'manual.legend.storage.storeInBox' },
  { key: 'keep_airtight', icon: airSensitive, label: 'manual.legend.storage.keepAirtight' },
  { key: 'store_in_cake_display_case', icon: cakeCase, label: 'manual.legend.storage.cakeDisplayCase' }
]
const DISPLAY = [
  { key: 'arrange_in_bakery_display_case', icon: bakeryCase, label: 'manual.legend.display.bakeryCase' },
  { key: 'arrange_in_cake_display_case', icon: cakeCase, label: 'manual.legend.display.cakeCase' },
  { key: 'arrange_in_glass_dome', icon: cover, label: 'manual.legend.display.glassDome' }
]

const has = (list, value) => Array.isArray(list) && list.includes(value)

export const useCareInfo = () => {
  const { t } = useTranslation()

  const shelfLife = (item) => Number(item?.shelf_life_days ?? item?.shelfLife) || null

  const reheat = (item) =>
    item?.can_reheat
      ? {
          ok: true,
          icon: oven,
          label: t('manual.legend.reheat.canReheat'),
          temperature: item.reheat_temperature ? `${item.reheat_temperature}°C` : '',
          time: `${item.reheat_time_min || 5}–${item.reheat_time_max || 7} ${t('manual.minutes')}`
        }
      : { ok: false, icon: noHeat, label: t('manual.legend.reheat.cannotReheat') }

  const storageOf = (item) =>
    STORAGE.filter((s) => has(item?.storage_methods, s.key)).map((s) => ({ key: s.key, icon: s.icon, label: t(s.label) }))

  const displayOf = (item) =>
    DISPLAY.filter((d) => has(item?.display_methods, d.key)).map((d) => ({ key: d.key, icon: d.icon, label: t(d.label) }))

  const precautionsOf = (item) => [
    ...(item?.avoid_moisture ? [{ key: 'moisture', icon: drop, label: t('manual.legend.precautions.avoidMoisture') }] : []),
    ...(item?.avoid_sunlight ? [{ key: 'sun', icon: sun, label: t('manual.legend.precautions.avoidSunlight') }] : []),
    ...(item?.temperature_sensitive ? [{ key: 'temp', icon: humidity, label: t('manual.legend.precautions.temperatureSensitive') }] : []),
    { key: 'care', icon: warning, label: t('manual.legend.precautions.handleWithCare') }
  ]

  // Up to three short facts for a product card.
  const highlights = (item) => {
    const out = []
    const days = shelfLife(item)
    if (days) out.push({ key: 'shelf', icon: clock, label: t('catalog.keepsDays', { n: days }) })
    if (item?.can_reheat) out.push({ key: 'reheat', icon: oven, label: t('catalog.canReheat') })
    if (item?.temperature_sensitive || has(item?.storage_methods, 'store_in_refrigerator'))
      out.push({ key: 'cool', icon: fridge, label: t('catalog.keepCool') })
    return out.slice(0, 3)
  }

  return { shelfLife, reheat, storageOf, displayOf, precautionsOf, highlights }
}
