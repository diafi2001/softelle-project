export const COLOR_OPTIONS = [
  { value: '#d4a7a0', label: 'Blush' },
  { value: '#ecd9d5', label: 'Rosé' },
  { value: '#f4efe7', label: 'Ivory' },
  { value: '#efe7db', label: 'Sand' },
  { value: '#e8ddd0', label: 'Champagne' },
  { value: '#d4c5b0', label: 'Oat' },
  { value: '#a68a6f', label: 'Taupe' },
  { value: '#c9a25f', label: 'Gold' },
  { value: '#b9807a', label: 'Berry' },
  { value: '#ff2200', label: 'red' },
  { value: '#2b2118', label: 'Noir' },
]

export function colorName(hex) {
  if (typeof hex !== 'string' || !hex) return 'softTone'
  const match = COLOR_OPTIONS.find(
    (option) => option.value.toLowerCase() === hex.toLowerCase(),
  )
  return match ? match.label : 'softTone'
}
