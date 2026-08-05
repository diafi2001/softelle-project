import { COLOR_OPTIONS } from '../../constants/colors'

const STATIC_MAP = Object.fromEntries(
  COLOR_OPTIONS.map((option) => [option.value.toLowerCase(), option.label]),
)

export function colorNameFromHex(hex, products = []) {
  if (!hex) return ''
  const lower = hex.toLowerCase()
  for (const product of products) {
    const match = (product.colors ?? []).find(
      (color) => (color.hex ?? '').toLowerCase() === lower,
    )
    if (match?.name) return match.name
  }
  return STATIC_MAP[lower] ?? hex
}
