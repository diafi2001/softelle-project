import { PRODUCTS, SIZES } from '../../data/products'
import { WILAYAS } from '../../constants/wilayas'

function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(20260801)
const pick = (arr) => arr[Math.floor(rand() * arr.length)]
const between = (min, max) => Math.floor(rand() * (max - min + 1)) + min

const COLOR_MAP = {
  '#d4a7a0': 'Blush',
  '#2b2118': 'Noir',
  '#e8ddd0': 'Ivory',
  '#ecd9d5': 'Rosé',
  '#efe7db': 'Sand',
  '#c9a25f': 'Gold',
  '#f4efe7': 'Champagne',
  '#d4c5b0': 'Oat',
  '#b9807a': 'Berry',
  '#a68a6f': 'Taupe',
}

const WILAYA_POOL = [
  { wilaya: 'Alger', commune: 'Hydra' },
  { wilaya: 'Alger', commune: 'Bab Ezzouar' },
  { wilaya: 'Alger', commune: 'Birkhadem' },
  { wilaya: 'Oran', commune: 'Es Senia' },
  { wilaya: 'Oran', commune: 'Bir El Djir' },
  { wilaya: 'Constantine', commune: 'El Khroub' },
  { wilaya: 'Sétif', commune: 'El Eulma' },
  { wilaya: 'Blida', commune: 'Boufarik' },
  { wilaya: 'Tizi Ouzou', commune: 'Draâ Ben Khedda' },
  { wilaya: 'Annaba', commune: 'El Bouni' },
  { wilaya: 'Batna', commune: 'Tazoult' },
  { wilaya: 'Béjaïa', commune: 'Akbou' },
  { wilaya: 'Tipaza', commune: 'Bou Ismaïl' },
  { wilaya: 'Boumerdès', commune: 'Bordj Menaïel' },
  { wilaya: 'Mostaganem', commune: 'Aïn Sidi Cherif' },
  { wilaya: 'Ghardaïa', commune: 'Métlili' },
  { wilaya: 'Tlemcen', commune: 'Mansourah' },
  { wilaya: 'Skikda', commune: 'El Hadiek' },
  { wilaya: 'Jijel', commune: 'El Milia' },
  { wilaya: 'Ouargla', commune: 'Rouissat' },
]

const FIRST_NAMES = [
  'Amelia', 'Lina', 'Nour', 'Yasmine', 'Sofia', 'Camille', 'Elodie',
  'Ines', 'Maya', 'Salma', 'Hiba', 'Rania', 'Selma', 'Dina', 'Farah', 'Imane',
]
const LAST_NAMES = [
  'Durand', 'Meziane', 'Benali', 'Khelifi', 'Rossi', 'Laurent', 'Moreau',
  'Ait Ali', 'Bensalem', 'Haddad', 'Zerrouki', 'Touati', 'Belkacem', 'Amrani', 'Cherif', 'Bouzid',
]

const STREETS = [
  '12 Rue Didouche Mourad', 'Cité 200 Logements, Bt 5',
  '27 Avenue du 1er Novembre', 'Rue des Frères Bouadou',
  'Villa n°14, Lotissement El Yasmine', 'Cité des Oliviers, Bt 3',
  '8 Rue Larbi Ben M’hidi', 'Cité El Amel, N°22',
  'Rue des Martyrs', 'Domaine El Baraka, N°7',
  'Cité 80 Logements, Bt 9', 'Rue Khemisti, N°31',
]

function customerName() {
  return `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`
}

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function iso(date) {
  return date.toISOString()
}

export function buildSeed() {
  const createdAt = new Date('2026-08-01T12:00:00Z').getTime()

  const categories = [
    {
      id: 'sleepwear',
      name: 'Sleepwear',
      slug: 'sleepwear',
      description: 'Silk, satin and modal nightwear crafted for the softest nights.',
      image: 'https://picsum.photos/seed/admin-cat-sleep/640/480',
      banner: 'https://picsum.photos/seed/admin-cat-sleep-banner/1400/400',
      seoTitle: 'Luxury Sleepwear | Softelle',
      seoDescription: 'Explore silk & satin nightwear designed for ultimate comfort.',
      active: true,
      createdAt: iso(new Date(createdAt - 200 * 86400000)),
    },
    {
      id: 'robes',
      name: 'Satin Robes',
      slug: 'satin-robes',
      description: 'Elegant satin and silk robes for graceful mornings and evenings.',
      image: 'https://picsum.photos/seed/admin-cat-robes/640/480',
      banner: 'https://picsum.photos/seed/admin-cat-robes-banner/1400/400',
      seoTitle: 'Satin Robes & Kimonos | Softelle',
      seoDescription: 'Wrap yourself in luxury with our satin robes and silk kimonos.',
      active: true,
      createdAt: iso(new Date(createdAt - 190 * 86400000)),
    },
    {
      id: 'loungewear',
      name: 'Loungewear',
      slug: 'loungewear',
      description: 'Soft, breathable loungewear for comfort that lasts all day.',
      image: 'https://picsum.photos/seed/admin-cat-lounge/640/480',
      banner: 'https://picsum.photos/seed/admin-cat-lounge-banner/1400/400',
      seoTitle: 'Loungewear | Softelle',
      seoDescription: 'Premium loungewear sets and separates for everyday softness.',
      active: true,
      createdAt: iso(new Date(createdAt - 180 * 86400000)),
    },
    {
      id: 'pajamas',
      name: 'Pajamas',
      slug: 'pajamas',
      description: 'Classic and cozy pajama sets in silk, satin and cotton.',
      image: 'https://picsum.photos/seed/admin-cat-pajamas/640/480',
      banner: 'https://picsum.photos/seed/admin-cat-pajamas-banner/1400/400',
      seoTitle: 'Pajama Sets | Softelle',
      seoDescription: 'Beautifully tailored pajama sets for restful nights.',
      active: true,
      createdAt: iso(new Date(createdAt - 170 * 86400000)),
    },
    {
      id: 'accessories',
      name: 'Accessories',
      slug: 'accessories',
      description: 'Silk eye masks, scrunchies and delicate finishing touches.',
      image: 'https://picsum.photos/seed/admin-cat-accessories/640/480',
      banner: 'https://picsum.photos/seed/admin-cat-accessories-banner/1400/400',
      seoTitle: 'Silk Accessories | Softelle',
      seoDescription: 'Luxurious silk accessories to complete your ritual.',
      active: true,
      createdAt: iso(new Date(createdAt - 160 * 86400000)),
    },
  ]

  const products = PRODUCTS.map((product, index) => {
    const colors = product.colors.map((hex) => ({
      name: COLOR_MAP[hex] ?? 'Tone',
      hex,
    }))
    return {
      id: product.id,
      name: product.name,
      slug: slugify(product.name),
      category: product.category,
      brand: 'Softelle',
      sku: `SL-${1000 + index}`,
      price: product.price,
      discountPrice: product.oldPrice ?? null,
      description:
        'Crafted in the Softelle atelier from the finest silks and satins. Feather-light, breathable and impossibly soft against the skin — designed to make every night feel like a retreat.',
      image: product.image,
      gallery: [
        product.image,
        `https://picsum.photos/seed/${product.image.split('/seed/')[1].split('/')[0]}-alt1/600/760`,
        `https://picsum.photos/seed/${product.image.split('/seed/')[1].split('/')[0]}-alt2/600/760`,
      ],
      video: null,
      colors,
      sizes: [...SIZES],
      stock: between(4, 86),
      reserved: between(0, 12),
      status: 'active',
      featured: index < 4,
      bestSeller: product.badge === 'Best Seller',
      newArrival: product.badge === 'New',
      flashSale: index < 2 && Boolean(product.oldPrice),
      createdAt: iso(new Date(createdAt - (220 - index * 9) * 86400000)),
      updatedAt: iso(new Date(createdAt - between(1, 40) * 86400000)),
    }
  })

  const accessories = [
    {
      id: 'acc-1',
      name: 'Mulberry Silk Sleep Mask',
      slug: 'mulberry-silk-sleep-mask',
      category: 'Accessories',
      brand: 'Softelle',
      sku: 'SL-9001',
      price: 29,
      discountPrice: null,
      description: 'A buttery-soft silk sleep mask that blocks the light in pure luxury.',
      image: 'https://picsum.photos/seed/admin-acc-mask/600/760',
      gallery: [
        'https://picsum.photos/seed/admin-acc-mask/600/760',
        'https://picsum.photos/seed/admin-acc-mask-alt1/600/760',
      ],
      video: null,
      colors: [{ name: 'Ivory', hex: '#e8ddd0' }, { name: 'Blush', hex: '#d4a7a0' }],
      sizes: ['One Size'],
      stock: 52,
      reserved: 3,
      status: 'active',
      featured: false,
      bestSeller: false,
      newArrival: true,
      flashSale: false,
      createdAt: iso(new Date(createdAt - 45 * 86400000)),
      updatedAt: iso(new Date(createdAt - 10 * 86400000)),
    },
    {
      id: 'acc-2',
      name: 'Silk Scrunchie Trio',
      slug: 'silk-scrunchie-trio',
      category: 'Accessories',
      brand: 'Softelle',
      sku: 'SL-9002',
      price: 24,
      discountPrice: 32,
      description: 'Three delicate silk scrunchies in coordinated tones — gentle on hair, beautiful in every bun.',
      image: 'https://picsum.photos/seed/admin-acc-scrunchie/600/760',
      gallery: [
        'https://picsum.photos/seed/admin-acc-scrunchie/600/760',
        'https://picsum.photos/seed/admin-acc-scrunchie-alt1/600/760',
      ],
      video: null,
      colors: [{ name: 'Rosé', hex: '#ecd9d5' }, { name: 'Champagne', hex: '#f4efe7' }],
      sizes: ['One Size'],
      stock: 6,
      reserved: 2,
      status: 'active',
      featured: false,
      bestSeller: false,
      newArrival: true,
      flashSale: true,
      createdAt: iso(new Date(createdAt - 30 * 86400000)),
      updatedAt: iso(new Date(createdAt - 3 * 86400000)),
    },
  ]

  products.push(...accessories)

  const customers = Array.from({ length: 16 }, (_, index) => {
    const name = customerName()
    const email =
      slugify(name).replace('-', '.') + `${index + 1}@example.com`
    const location = pick(WILAYA_POOL)
    return {
      id: `c-${index + 1}`,
      name,
      email,
      phone: `05${between(50, 59)} ${between(10, 99)} ${between(10, 99)} ${between(10, 99)}`,
      wilaya: location.wilaya,
      commune: location.commune,
      address: pick(STREETS),
      status: index < 14 ? 'active' : 'inactive',
      createdAt: iso(new Date(createdAt - between(30, 340) * 86400000)),
      lastLogin: rand() > 0.4 ? iso(new Date(createdAt - between(0, 25) * 86400000)) : null,
      notes: '',
      wishlist: [pick(products).id, pick(products).id],
    }
  })

  const STATUS_POOL = [
    'delivered', 'delivered', 'delivered', 'delivered',
    'completed', 'completed', 'completed',
    'shipped', 'shipped',
    'out_for_delivery',
    'packed',
    'preparing',
    'confirmed', 'confirmed',
    'pending', 'pending',
    'cancelled', 'cancelled',
    'returned',
    'refunded',
  ]

  const TERMINAL_POOL = ['delivered', 'delivered', 'delivered', 'completed', 'completed', 'cancelled', 'returned', 'refunded']

  const STATUS_ORDER = [
    'pending',
    'confirmed',
    'preparing',
    'packed',
    'shipped',
    'out_for_delivery',
    'delivered',
    'completed',
  ]

  function makeTimeline(status, placedAt, by) {
    const steps = STATUS_ORDER.slice(0, STATUS_ORDER.indexOf(status) + 1)
    const offsets = [0, 2, 26, 44, 68, 88, 120, 144]
    return steps.map((step, stepIndex) => ({
      status: step,
      date: iso(new Date(placedAt.getTime() + offsets[stepIndex] * 3600000)),
      by,
      note:
        stepIndex === 0
          ? 'Order placed'
          : stepIndex === steps.length - 1
            ? 'Status updated'
            : '',
    }))
  }

  const orders = []
  const now = new Date()
  let orderSeq = 1000

  for (let monthsAgo = 11; monthsAgo >= 0; monthsAgo--) {
    const growth = 11 - monthsAgo
    const count = 6 + growth + between(0, 5) + (monthsAgo === 0 ? 9 : 0)
    for (let i = 0; i < count; i++) {
      orderSeq++
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - monthsAgo,
        between(1, 27),
        between(8, 20),
        between(0, 59),
      )
      if (date > now) date.setTime(now.getTime() - between(1, 6) * 3600000)

      const customer = pick(customers)
      const location = pick(WILAYA_POOL)
      const itemCount = rand() < 0.55 ? 1 : rand() < 0.75 ? 2 : 3
      const items = []
      for (let k = 0; k < itemCount; k++) {
        const product = pick(products)
        const quantity = rand() < 0.7 ? 1 : 2
        items.push({
          productId: product.id,
          name: product.name,
          image: product.image,
          size: pick(product.sizes),
          color: pick(product.colors).name,
          quantity,
          price: product.discountPrice ?? product.price,
        })
      }
      const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
      const hasDiscount = subtotal >= 100 && rand() < 0.3
      const discount = hasDiscount ? Number((subtotal * 0.1).toFixed(2)) : 0
      const commune = location.commune
      const deliveryFee = subtotal - discount >= 75 ? 0 : 6
      const total = Number((subtotal - discount + deliveryFee).toFixed(2))
      const paymentMethod = rand() < 0.62 ? 'cod' : 'card'
      const isTerminal = monthsAgo >= 5
      const status = pick(isTerminal ? TERMINAL_POOL : STATUS_POOL)
      const by = pick(['Amelia Laurent', 'Khadija Benali', 'Lina Meziane', 'System'])

      orders.push({
        id: `SL-${orderSeq.toString(36).toUpperCase()}X${orderSeq % 7}${String.fromCharCode(65 + (orderSeq % 26))}`,
        customerId: customer.id,
        customerName: customer.name,
        phone: customer.phone,
        wilaya: location.wilaya,
        commune,
        address: customer.address,
        items,
        quantity: items.reduce((sum, item) => sum + item.quantity, 0),
        subtotal: Number(subtotal.toFixed(2)),
        discount,
        deliveryFee,
        total,
        paymentMethod,
        status,
        date: iso(date),
        createdAt: iso(date),
        updatedAt: iso(new Date(date.getTime() + 3600000)),
        notes: rand() < 0.12 ? pick(['Please call before delivery.', 'Gift wrap requested.', 'Leave with the concierge.']) : '',
        timeline: makeTimeline(status, date, by),
        tracking: makeTimeline(status, date, by).filter(
          (entry) => STATUS_ORDER.indexOf(entry.status) >= 3,
        ),
        source: pick(['store', 'store', 'store', 'instagram', 'pos']),
      })
    }
  }

  const today = new Date()
  today.setHours(10, 15, 0, 0)
  const todayOrders = [
    { status: 'pending', hoursAgo: 1 },
    { status: 'pending', hoursAgo: 3 },
    { status: 'confirmed', hoursAgo: 4 },
    { status: 'confirmed', hoursAgo: 6 },
    { status: 'preparing', hoursAgo: 7 },
    { status: 'out_for_delivery', hoursAgo: 9 },
    { status: 'delivered', hoursAgo: 11 },
  ]
  todayOrders.forEach(({ status, hoursAgo }) => {
    orderSeq++
    const date = new Date(today.getTime() - hoursAgo * 3600000)
    const customer = pick(customers)
    const location = pick(WILAYA_POOL)
    const product = pick(products)
    const subtotal = product.price
    const discount = 0
    const deliveryFee = subtotal >= 75 ? 0 : 6
    const total = subtotal + deliveryFee
    const by = pick(['Amelia Laurent', 'Khadija Benali', 'System'])
    orders.push({
      id: `SL-T${orderSeq.toString(36).toUpperCase()}${String.fromCharCode(65 + (orderSeq % 26))}`,
      customerId: customer.id,
      customerName: customer.name,
      phone: customer.phone,
      wilaya: location.wilaya,
      commune: location.commune,
      address: customer.address,
      items: [
        {
          productId: product.id,
          name: product.name,
          image: product.image,
          size: pick(product.sizes),
          color: pick(product.colors).name,
          quantity: 1,
          price: product.discountPrice ?? product.price,
        },
      ],
      quantity: 1,
      subtotal,
      discount,
      deliveryFee,
      total,
      paymentMethod: rand() < 0.5 ? 'cod' : 'card',
      status,
      date: iso(date),
      createdAt: iso(date),
      updatedAt: iso(date),
      notes: '',
      timeline: makeTimeline(status, date, by),
      tracking: makeTimeline(status, date, by).filter(
        (entry) => STATUS_ORDER.indexOf(entry.status) >= 3,
      ),
      source: pick(['store', 'store', 'instagram']),
    })
  })

  orders.sort((a, b) => new Date(b.date) - new Date(a.date))

  const reviews = [
    { rating: 5, title: 'Absolute perfection', text: 'The silk is unbelievably soft and the cut is flawless. I feel luxurious every night.', status: 'approved', date: 6 },
    { rating: 5, title: 'Worth every cent', text: 'Quality shows in every seam. Delivery was quick and packaging felt like a gift.', status: 'approved', date: 12 },
    { rating: 4, title: 'Beautiful piece', text: 'Gorgeous color, elegant silhouette. Sizing runs slightly large but very comfortable.', status: 'approved', date: 18 },
    { rating: 5, title: 'Third time ordering', text: 'Softelle is now my go-to for sleepwear. Consistent quality every single time.', status: 'approved', date: 25 },
    { rating: 3, title: 'Nice but delicate', text: 'Lovely robe, though the satin needs careful handling. Hand wash only as advised.', status: 'pending', date: 2 },
    { rating: 5, title: 'Dreamy fabric', text: 'Like wearing a cloud. The champagne tone is even prettier in person.', status: 'approved', date: 9 },
    { rating: 2, title: 'Runs large', text: 'Ordered my usual size but it felt baggy. Exchange process was easy though.', status: 'pending', date: 1 },
    { rating: 5, title: 'Luxury at home', text: 'The kimono robe turned my mornings into a ritual. Exquisite quality.', status: 'approved', date: 15 },
    { rating: 4, title: 'Great gift', text: 'Bought for my sister’s wedding. She adored it — gift wrapping was lovely.', status: 'approved', date: 21 },
    { rating: 5, title: 'Softest loungewear', text: 'Living in these lounge sets. Breathable, elegant, effortless.', status: 'approved', date: 8 },
    { rating: 5, title: 'Could not love more', text: 'The pajama set is a dream. True to size and so soft.', status: 'pending', date: 4 },
    { rating: 1, title: 'Delayed delivery', text: 'Order took longer than expected. Product itself is beautiful when it arrived.', status: 'pending', date: 3 },
    { rating: 5, title: 'Immaculate', text: 'Feels expensive, looks expensive. A new standard for sleepwear.', status: 'approved', date: 30 },
    { rating: 4, title: 'Elegant nightshirt', text: 'Light and airy. Perfect for warm nights.', status: 'approved', date: 14 },
  ].map((review, index) => {
    const product = pick(products)
    return {
      id: `r-${index + 1}`,
      productId: product.id,
      productName: product.name,
      customerName: customerName(),
      rating: review.rating,
      title: review.title,
      text: review.text,
      status: review.status,
      verified: rand() < 0.8,
      date: iso(new Date(now.getTime() - review.date * 86400000)),
    }
  })

  const coupons = [
    { id: 'cp-1', code: 'SOFTELLE10', type: 'percent', value: 10, minSpend: 0, maxDiscount: null, usageLimit: 500, usedCount: 312, expiresAt: iso(new Date(now.getTime() + 60 * 86400000)), active: true, createdAt: iso(new Date(now.getTime() - 120 * 86400000)) },
    { id: 'cp-2', code: 'LUXE20', type: 'percent', value: 20, minSpend: 120, maxDiscount: 40, usageLimit: 250, usedCount: 198, expiresAt: iso(new Date(now.getTime() + 30 * 86400000)), active: true, createdAt: iso(new Date(now.getTime() - 90 * 86400000)) },
    { id: 'cp-3', code: 'WELCOME15', type: 'percent', value: 15, minSpend: 50, maxDiscount: 25, usageLimit: 1000, usedCount: 843, expiresAt: iso(new Date(now.getTime() + 90 * 86400000)), active: true, createdAt: iso(new Date(now.getTime() - 200 * 86400000)) },
    { id: 'cp-4', code: 'GIFT20', type: 'fixed', value: 20, minSpend: 100, maxDiscount: null, usageLimit: 150, usedCount: 61, expiresAt: iso(new Date(now.getTime() - 5 * 86400000)), active: false, createdAt: iso(new Date(now.getTime() - 60 * 86400000)) },
    { id: 'cp-5', code: 'SILKSALE', type: 'percent', value: 25, minSpend: 150, maxDiscount: 60, usageLimit: 200, usedCount: 0, expiresAt: iso(new Date(now.getTime() + 15 * 86400000)), active: true, createdAt: iso(new Date(now.getTime() - 12 * 86400000)) },
    { id: 'cp-6', code: 'VIP30', type: 'percent', value: 30, minSpend: 200, maxDiscount: 80, usageLimit: 50, usedCount: 200, expiresAt: iso(new Date(now.getTime() + 45 * 86400000)), active: false, createdAt: iso(new Date(now.getTime() - 150 * 86400000)) },
  ]

  const notifications = [
    { id: 'n-1', type: 'new_order', title: 'New order SL-TB7A', message: 'A new order was placed by Amelia Durand (Alger) for $95.00.', read: false, createdAt: iso(new Date(now.getTime() - 18 * 60000)) },
    { id: 'n-2', type: 'low_stock', title: 'Low stock alert', message: 'Silk Scrunchie Trio has only 6 units left in stock.', read: false, createdAt: iso(new Date(now.getTime() - 52 * 60000)) },
    { id: 'n-3', type: 'new_review', title: 'New review pending', message: 'A 5-star review is waiting for approval on Milan Silk Slip Dress.', read: false, createdAt: iso(new Date(now.getTime() - 2 * 3600000)) },
    { id: 'n-4', type: 'new_customer', title: 'New customer registered', message: 'Farah Bouzid just created an account on the store.', read: true, createdAt: iso(new Date(now.getTime() - 5 * 3600000)) },
    { id: 'n-5', type: 'order_cancelled', title: 'Order cancelled', message: 'Order SL-8F3K2M was cancelled by the customer.', read: true, createdAt: iso(new Date(now.getTime() - 9 * 3600000)) },
    { id: 'n-6', type: 'system', title: 'Backup completed', message: 'The nightly database backup finished successfully.', read: true, createdAt: iso(new Date(now.getTime() - 26 * 3600000)) },
    { id: 'n-7', type: 'new_order', title: 'New order SL-4Q7Z', message: 'New order placed by Salma Touati (Oran) for $129.00.', read: true, createdAt: iso(new Date(now.getTime() - 30 * 3600000)) },
    { id: 'n-8', type: 'system', title: 'Maintenance window', message: 'Scheduled maintenance on Friday 02:00 — 04:00 UTC.', read: true, createdAt: iso(new Date(now.getTime() - 50 * 3600000)) },
  ]

  const settings = {
    store: {
      name: 'Softelle',
      tagline: 'Luxury sleepwear, satin robes & loungewear',
      email: 'hello@softelle.com',
      phone: '0550 12 34 56',
      currency: 'USD',
      logo: 'https://picsum.photos/seed/admin-logo/120/120',
    },
    shipping: {
      freeThreshold: 75,
      dispatchHours: 24,
      homeDays: '3–5',
      communeDays: '2–4',
      nationalCoverage: true,
      wilayas: WILAYAS.map((wilaya) => {
        const remote = ['Tamanrasset', 'Tindouf', 'Illizi', 'Bechar', 'Adrar', 'Timimoun', 'In Salah', 'Djanet'].includes(wilaya.name)
        return {
          code: wilaya.code,
          name: wilaya.name,
          homeEnabled: true,
          communeEnabled: true,
          homeFee: remote ? 10 : 6,
          communeFee: 3,
        }
      }),
    },
    payments: {
      cod: { enabled: true, label: 'Cash on Delivery' },
      card: { enabled: true, label: 'Card online' },
      label: 'Payment methods',
    },
    taxes: {
      enabled: false,
      rate: 0,
      includedInPrice: true,
    },
    notifications: {
      newOrder: true,
      lowStock: true,
      newCustomer: true,
      newReview: true,
      orderCancelled: true,
      systemAlerts: true,
    },
    emailTemplates: {
      orderConfirmed: { subject: 'Your Softelle order is confirmed', body: 'Hello {name}, your order {order} has been confirmed.' },
      orderShipped: { subject: 'Your order has shipped', body: 'Hello {name}, your order {order} is on its way.' },
      orderDelivered: { subject: 'Delivered', body: 'Hello {name}, your order {order} has been delivered. Enjoy!' },
    },
    smsTemplates: {
      orderConfirmed: { body: 'Softelle: your order {order} is confirmed.' },
      outForDelivery: { body: 'Softelle: your order {order} is out for delivery.' },
    },
  }

  return {
    categories,
    products,
    customers,
    orders,
    reviews,
    coupons,
    notifications,
    settings,
  }
}
