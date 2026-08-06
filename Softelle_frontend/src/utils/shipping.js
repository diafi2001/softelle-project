import { usePublicSettingsStore } from '../store/settingsStore'

export function getShippingSettings() {
  try {
    return usePublicSettingsStore.getState()?.settings?.shipping ?? null
  } catch {
    return null
  }
}

export function getWilayaShipping(wilayaName) {
  const shipping = getShippingSettings()
  if (!shipping) return null

  const defaults = {
    homeFee:
      typeof shipping.defaultHomeFee === 'number' ? shipping.defaultHomeFee : null,
    communeFee:
      typeof shipping.defaultCommuneFee === 'number'
        ? shipping.defaultCommuneFee
        : null,
  }

  if (!wilayaName) return defaults

  const wilayas = shipping.wilayas
  const match = Array.isArray(wilayas)
    ? wilayas.find(
        (w) => w.name === wilayaName || String(w.code) === String(wilayaName),
      )
    : null

  return {
    homeEnabled: match?.homeEnabled !== false,
    communeEnabled: match?.communeEnabled !== false,
    homeFee: typeof match?.homeFee === 'number' ? match.homeFee : defaults.homeFee,
    communeFee:
      typeof match?.communeFee === 'number' ? match.communeFee : defaults.communeFee,
  }
}
