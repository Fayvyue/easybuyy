export const CATEGORIES = [
  {
    id: 'phones-tablets',
    name: 'Phones & Tablets',
    shortName: 'Phones & Tablets',
    description: 'Latest smartphones, slim tablets, fast chargers & power banks.',
    image: '/images/smartphone-black.jpg',
    accent: '#E6F4EE',
  },
  {
    id: 'electronics',
    name: 'Electronics',
    shortName: 'Electronics',
    description: 'Studio headphones, smartwatches, and portable audio gear.',
    image: '/images/headphones-wireless.webp',
    accent: '#E9EEF9',
  },
  {
    id: 'fashion',
    name: 'Fashion',
    shortName: 'Fashion',
    description: 'Everyday wardrobe staples, athletic footwear, bags & eyewear.',
    image: '/images/cotton-tshirt.webp',
    accent: '#F5ECE9',
  },
  {
    id: 'home-kitchen',
    name: 'Home & Kitchen',
    shortName: 'Home & Kitchen',
    description: 'Reliable appliances and modern cookware for effortless meals.',
    image: '/images/cookware-set.webp',
    accent: '#FEF3DC',
  },
  {
    id: 'health-beauty',
    name: 'Health & Beauty',
    shortName: 'Health & Beauty',
    description: 'Dermatologist-loved skincare, serums & daily nourishment.',
    image: '/images/skincare-set.jpg',
    accent: '#FCEAF0',
  },
  {
    id: 'groceries',
    name: 'Groceries',
    shortName: 'Groceries',
    description: 'Fresh farm produce, artisan coffee, pantry oils & organic goods.',
    image: '/images/organic-groceries.webp',
    accent: '#EAF5E4',
  },
]

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category]),
)
