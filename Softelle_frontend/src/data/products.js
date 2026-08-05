export const SIZES = ['XS', 'S', 'M', 'L', 'XL']

export const CATEGORIES = [
  {
    id: 'sleepwear',
    name: 'Sleepwear',
    description: 'Silk & satin sets',
    image: 'https://picsum.photos/seed/softelle-sleep/600/760',
    href: '/shop?category=sleepwear',
  },
  {
    id: 'robes',
    name: 'Satin Robes',
    description: 'Elegant evening robes',
    image: 'https://picsum.photos/seed/softelle-robes/600/760',
    href: '/shop?category=robes',
  },
  {
    id: 'loungewear',
    name: 'Loungewear',
    description: 'Soft comfort, all day',
    image: 'https://picsum.photos/seed/softelle-lounge/600/760',
    href: '/shop?category=loungewear',
  },
  {
    id: 'pajamas',
    name: 'Pajamas',
    description: 'Classic & cozy sets',
    image: 'https://picsum.photos/seed/softelle-pajamas/600/760',
    href: '/shop?category=pajamas',
  },
]

const base = (id, name, category, price, oldPrice, badge, colors, seed) => ({
  id,
  name,
  category,
  price,
  oldPrice,
  image: `https://picsum.photos/seed/${seed}/600/760`,
  badge,
  colors,
  sizes: SIZES,
})

export const PRODUCTS = [
  base('p1', 'Milan Silk Slip Dress', 'Sleepwear', 89, 119, 'Best Seller', ['#d4a7a0', '#2b2118', '#e8ddd0'], 'softelle-p1'),
  base('p2', 'Rosé Satin Pajama Set', 'Pajamas', 109, null, null, ['#ecd9d5', '#efe7db'], 'softelle-p2'),
  base('p3', 'Eterna Silk Robe', 'Robes', 129, 159, 'New', ['#c9a25f', '#2b2118', '#f4efe7'], 'softelle-p3'),
  base('p4', 'Cloud Cotton Lounge Set', 'Loungewear', 79, null, null, ['#d4c5b0', '#b9807a'], 'softelle-p4'),
  base('p5', 'Vienna Satin Camisole', 'Sleepwear', 59, null, 'Trending', ['#ecd9d5', '#efe7db', '#2b2118'], 'softelle-p5'),
  base('p6', 'Monaco Silk Kimono', 'Robes', 139, 179, null, ['#a68a6f', '#2b2118'], 'softelle-p6'),
  base('p7', 'Misty Modal Nightshirt', 'Sleepwear', 69, null, 'New', ['#e8ddd0', '#d4a7a0'], 'softelle-p7'),
  base('p8', 'Amber Velvet Lounge Pants', 'Loungewear', 95, null, null, ['#b9807a', '#2b2118'], 'softelle-p8'),
  base('p9', 'Pearl Silk Chemise', 'Sleepwear', 99, null, 'Best Seller', ['#f4efe7', '#d4a7a0'], 'softelle-p9'),
  base('p10', 'Ivory Satin Wrap Robe', 'Robes', 119, 149, null, ['#efe7db', '#e8ddd0'], 'softelle-p10'),
  base('p11', 'Cashmere Modal Nightgown', 'Sleepwear', 139, null, null, ['#d4c5b0', '#2b2118'], 'softelle-p11'),
  base('p12', 'Linen Lounge Shorts', 'Loungewear', 49, null, null, ['#e8ddd0', '#a68a6f'], 'softelle-p12'),
  base('p13', 'Noir Silk Pajama Set', 'Pajamas', 119, null, 'Trending', ['#2b2118', '#c9a25f'], 'softelle-p13'),
  base('p14', 'Blush Satin Bralette', 'Sleepwear', 49, 69, null, ['#ecd9d5', '#d4a7a0'], 'softelle-p14'),
  base('p15', 'Oat Modal Lounge Dress', 'Loungewear', 85, null, 'New', ['#efe7db', '#d4c5b0'], 'softelle-p15'),
  base('p16', 'Gold Trim Silk Kimono', 'Robes', 149, 189, null, ['#c9a25f', '#2b2118'], 'softelle-p16'),
  base('p17', 'Champagne Satin Slip', 'Sleepwear', 79, null, null, ['#e8ddd0', '#d4a7a0'], 'softelle-p17'),
  base('p18', 'Velvet Lounge Robe', 'Robes', 129, null, 'Best Seller', ['#b9807a', '#2b2118'], 'softelle-p18'),
  base('p19', 'Cotton Stripe PJ Set', 'Pajamas', 69, 89, null, ['#f4efe7', '#d4a7a0'], 'softelle-p19'),
  base('p20', 'Soft Knit Lounge Pants', 'Loungewear', 59, null, null, ['#d4c5b0', '#a68a6f'], 'softelle-p20'),
]

export const COLLECTIONS = [
  {
    id: 'silk',
    title: 'Pure Silk',
    tagline: 'The feel of a dream',
    image: 'https://picsum.photos/seed/softelle-silk/800/1000',
    href: '/shop?category=silk',
  },
  {
    id: 'satin',
    title: 'Satin Evenings',
    tagline: 'Elegance in every thread',
    image: 'https://picsum.photos/seed/softelle-satin/800/1000',
    href: '/shop?category=satin',
  },
  {
    id: 'everyday',
    title: 'Everyday Softness',
    tagline: 'Comfort that stays with you',
    image: 'https://picsum.photos/seed/softelle-everyday/800/1000',
    href: '/shop?category=loungewear',
  },
]

export const REVIEWS = [
  {
    name: 'Amelia R.',
    location: 'Paris',
    rating: 5,
    text: 'The silk slip dress is pure luxury. It feels like wearing a cloud — the quality is unmatched.',
    product: 'Milan Silk Slip Dress',
  },
  {
    name: 'Sofia K.',
    location: 'Milan',
    rating: 5,
    text: 'Finally a brand that gets sleepwear right. The satin pajama set is elegant and so comfortable.',
    product: 'Rosé Satin Pajama Set',
  },
  {
    name: 'Yasmine B.',
    location: 'Casablanca',
    rating: 5,
    text: 'Ordered the kimono robe and it exceeded expectations. Fast shipping and beautiful packaging.',
    product: 'Monaco Silk Kimono',
  },
]

export const INSTAGRAM_POSTS = [
  'https://picsum.photos/seed/softelle-ig1/500/500',
  'https://picsum.photos/seed/softelle-ig2/500/500',
  'https://picsum.photos/seed/softelle-ig3/500/500',
  'https://picsum.photos/seed/softelle-ig4/500/500',
  'https://picsum.photos/seed/softelle-ig5/500/500',
  'https://picsum.photos/seed/softelle-ig6/500/500',
]

export const HERO_IMAGE = 'https://sollybaby.com/cdn/shop/files/Blush-Pointelle-Sleep-Set-Temp-Retouch-4_a7065bee-0623-4686-97b8-525835df8a45.jpg?v=1776958690&width=683'
export const STORY_IMAGE = 'https://picsum.photos/seed/softelle-story/900/1000'
export const PROMO_IMAGE = 'https://picsum.photos/seed/softelle-promo/1200/700'
