import { usePublicSettingsStore } from '../store/settingsStore'

export function getShippingSettings() {
  try {
    return usePublicSettingsStore.getState()?.settings?.shipping ?? null
  } catch {
    return null
  }
}

export function getWilayaShipping(wilayaName) {
  if (!wilayaName) return null
  const shipping = getShippingSettings()
  const wilayas = shipping?.wilayas
  if (!Array.isArray(wilayas)) return null
  const match = wilayas.find(
    (w) => w.name === wilayaName || String(w.code) === String(wilayaName),
  )
  if (!match) return null
  return {
    homeEnabled: match.homeEnabled !== false,
    communeEnabled: match.communeEnabled !== false,
    homeFee: typeof match.homeFee === 'number' ? match.homeFee : null,
    communeFee: typeof match.communeFee === 'number' ? match.communeFee : null,
  }
}
