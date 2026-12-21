import type {
  Category,
  Coupon,
  Department,
  Faq,
  Product,
  Recipe,
  Store,
  Tone,
} from './types';

export const departments: Department[] = [
  {
    slug: 'produce',   





    
    name: 'Fruits & Vegetables',
    tagline: 'Picked for the week',
    icon: 'carrot',
    tone: 'sage',
  },
  {
    slug: 'dairy',
    name: 'Dairy, Bread & Eggs',
    tagline: 'The breakfast shelf',
    icon: 'milk',
    tone: 'sky',
  },
  {
    slug: 'staples',
    name: 'Staples & Grains',
    tagline: 'Fill the pantry',
    icon: 'wheat',
    tone: 'butter',
  },
  {
    slug: 'snacks',
    name: 'Snacks & Drinks',
    tagline: 'Little everyday joys',
    icon: 'cookie',
    tone: 'peach',
  },
  {
    slug: 'instant',
    name: 'Breakfast & Instant',
    tagline: 'Shortcuts worth taking',
    icon: 'cooking-pot',
    tone: 'sand',
  },
  {
    slug: 'home',
    name: 'Home & Cleaning',
    tagline: 'A fresher home',
    icon: 'spray',
    tone: 'mint',
  },
  {
    slug: 'care',
    name: 'Personal Care',
    tagline: 'Kind to your routine',
    icon: 'droplets',
    tone: 'blush',
  },
  {
    slug: 'baby',
    name: 'Baby & Kids',
    tagline: 'Small things, big care',
    icon: 'baby',
    tone: 'lilac',
  },
];

export const categories: Category[] = [
  { slug: 'fresh-vegetables', name: 'Fresh Vegetables', departmentSlug: 'produce', icon: 'carrot', blurb: 'Leafy greens, roots and everyday veg.', tone: 'sage' },
  { slug: 'fresh-fruits', name: 'Fresh Fruits', departmentSlug: 'produce', icon: 'apple', blurb: 'Seasonal fruit, ready to eat.', tone: 'peach' },
  { slug: 'herbs', name: 'Herbs & Seasoning', departmentSlug: 'produce', icon: 'leaf', blurb: 'A little freshness on top.', tone: 'mint' },
  { slug: 'milk-cream', name: 'Milk & Cream', departmentSlug: 'dairy', icon: 'milk', blurb: 'Daily dairy, chilled and simple.', tone: 'sky' },
  { slug: 'curd-paneer', name: 'Curd & Paneer', departmentSlug: 'dairy', icon: 'package', blurb: 'Soft, fresh and ready to serve.', tone: 'sand' },
  { slug: 'bakery', name: 'Bread & Bakery', departmentSlug: 'dairy', icon: 'croissant', blurb: 'Slow mornings start here.', tone: 'butter' },
  { slug: 'eggs', name: 'Eggs', departmentSlug: 'dairy', icon: 'egg', blurb: 'Farm eggs for every meal.', tone: 'sand' },
  { slug: 'rice', name: 'Rice & Rice Products', departmentSlug: 'staples', icon: 'wheat', blurb: 'Everyday and celebration rice.', tone: 'butter' },
  { slug: 'flours', name: 'Atta & Flours', departmentSlug: 'staples', icon: 'wheat', blurb: 'For rotis, bakes and batters.', tone: 'sand' },
  { slug: 'dals', name: 'Dals & Pulses', departmentSlug: 'staples', icon: 'wheat', blurb: 'The quiet backbone of dinner.', tone: 'butter' },
  { slug: 'oils-ghee', name: 'Oils & Ghee', departmentSlug: 'staples', icon: 'droplets', blurb: 'Clean cooking fats.', tone: 'butter' },
  { slug: 'spices', name: 'Masala & Spices', departmentSlug: 'staples', icon: 'sparkles', blurb: 'Small jars, big flavour.', tone: 'peach' },
  { slug: 'tea-coffee', name: 'Tea & Coffee', departmentSlug: 'snacks', icon: 'coffee', blurb: 'Your daily cup.', tone: 'sand' },
  { slug: 'biscuits', name: 'Biscuits & Cookies', departmentSlug: 'snacks', icon: 'cookie', blurb: 'For the tin and the tea.', tone: 'peach' },
  { slug: 'chips-namkeen', name: 'Chips & Namkeen', departmentSlug: 'snacks', icon: 'cookie', blurb: 'Crunchy, salty, shared.', tone: 'butter' },
  { slug: 'juices', name: 'Juices & Drinks', departmentSlug: 'snacks', icon: 'cup-soda', blurb: 'Something cold and bright.', tone: 'mint' },
  { slug: 'chocolate', name: 'Chocolate & Sweets', departmentSlug: 'snacks', icon: 'candy', blurb: 'A small square of joy.', tone: 'blush' },
  { slug: 'breakfast', name: 'Breakfast Cereals', departmentSlug: 'instant', icon: 'wheat', blurb: 'Mornings, made easier.', tone: 'butter' },
  { slug: 'noodles-pasta', name: 'Noodles & Pasta', departmentSlug: 'instant', icon: 'sandwich', blurb: 'Weeknight speed buttons.', tone: 'peach' },
  { slug: 'sauces', name: 'Sauces & Spreads', departmentSlug: 'instant', icon: 'cooking-pot', blurb: 'Finish the plate.', tone: 'sand' },
  { slug: 'ready-meals', name: 'Ready to Cook', departmentSlug: 'instant', icon: 'cooking-pot', blurb: 'A head start on dinner.', tone: 'peach' },
  { slug: 'cleaning', name: 'Cleaning Supplies', departmentSlug: 'home', icon: 'spray', blurb: 'For the weekly reset.', tone: 'mint' },
  { slug: 'kitchen', name: 'Kitchen Essentials', departmentSlug: 'home', icon: 'package', blurb: 'Useful things for the counter.', tone: 'sand' },
  { slug: 'storage', name: 'Storage & Organisers', departmentSlug: 'home', icon: 'package', blurb: 'A place for everything.', tone: 'sky' },
  { slug: 'bath-body', name: 'Bath & Body', departmentSlug: 'care', icon: 'droplets', blurb: 'Everyday body care.', tone: 'blush' },
  { slug: 'hair', name: 'Hair Care', departmentSlug: 'care', icon: 'droplets', blurb: 'Simple hair rituals.', tone: 'lilac' },
  { slug: 'oral', name: 'Oral Care', departmentSlug: 'care', icon: 'brush', blurb: 'A fresh start and finish.', tone: 'mint' },
  { slug: 'skin', name: 'Skin Care', departmentSlug: 'care', icon: 'sparkles', blurb: 'Gentle, no-fuss skincare.', tone: 'blush' },
  { slug: 'baby-food', name: 'Baby Food', departmentSlug: 'baby', icon: 'baby', blurb: 'First tastes, softly done.', tone: 'lilac' },
  { slug: 'diapers', name: 'Diapers & Wipes', departmentSlug: 'baby', icon: 'baby', blurb: 'The everyday essentials.', tone: 'sky' },
  { slug: 'baby-bath', name: 'Baby Bath', departmentSlug: 'baby', icon: 'droplets', blurb: 'Kind to tiny skin.', tone: 'mint' },
  { slug: 'kids-snacks', name: 'Kids Snacks', departmentSlug: 'baby', icon: 'cookie', blurb: 'Lunchbox-friendly bites.', tone: 'peach' },
];

type ProductRow = [
  name: string,
  brand: string,
  unit: string,
  price: number,
  mrp: number,
  icon: string,
  tone: Tone,
  tags?: string[],
  stock?: number,
  description?: string,
];

const productRows: Record<string, ProductRow[]> = {
  'fresh-vegetables': [
    ['Baby Spinach', 'Green Patch', '200 g', 39, 49, 'leaf', 'sage', ['organic', 'featured'], 24],
    ['Vine Tomatoes', 'Green Patch', '500 g', 32, 40, 'cherry', 'blush', ['bestseller'], 30],
    ['Tender Coconut', 'Coast & Co', '1 pc', 45, 50, 'droplets', 'mint', ['local'], 0],
    ['Sweet Corn', 'Farmyard', '2 pcs', 45, 55, 'sprout', 'butter', ['featured'], 16],
    ['Curry Leaf & Herb Bunch', 'Green Patch', '50 g', 19, 25, 'leaf', 'mint', ['local'], 22],
  ],
  'fresh-fruits': [
    ['Alphonso Mangoes', 'Kaveri Farms', '1 kg', 349, 420, 'citrus', 'butter', ['seasonal', 'featured'], 12],
    ['Robusta Bananas', 'Kaveri Farms', '6 pcs', 48, 60, 'banana', 'butter', ['bestseller'], 34],
    ['Himalayan Red Apples', 'Himalayan Orchard', '4 pcs', 169, 199, 'apple', 'blush', ['featured'], 18],
    ['Seedless Grapes', 'Farmyard', '500 g', 89, 110, 'grape', 'lilac', ['seasonal'], 20],
    ['Hass Avocado', 'Farmyard', '2 pcs', 189, 220, 'sprout', 'sage', ['new'], 9],
  ],
  herbs: [
    ['Fresh Basil', 'Green Patch', '50 g', 29, 35, 'leaf', 'sage', ['local'], 15],
    ['Mint Bunch', 'Green Patch', '50 g', 19, 25, 'leaf', 'mint', ['local'], 18],
    ['Lemongrass', 'Green Patch', '100 g', 35, 45, 'leaf', 'mint', ['local'], 8],
  ],
  'milk-cream': [
    ['Farm Fresh Milk', 'Meadow', '1 L', 68, 72, 'milk', 'sky', ['bestseller', 'featured'], 40],
    ['Almond Milk', 'Meadow', '1 L', 149, 175, 'milk', 'sky', ['vegan', 'new'], 14],
    ['Fresh Cream', 'Meadow', '200 ml', 85, 95, 'milk', 'sky', ['featured'], 20],
    ['Greek Yogurt', 'Meadow', '400 g', 99, 120, 'milk', 'sky', ['high-protein'], 12],
  ],
  'curd-paneer': [
    ['Malai Paneer', 'Meadow', '200 g', 89, 105, 'package', 'sand', ['bestseller'], 16],
    ['Fresh Curd', 'Meadow', '500 g', 42, 50, 'milk', 'sky', [], 25],
    ['Cheddar Slices', 'Meadow', '200 g', 159, 185, 'package', 'butter', [], 10],
    ['Salted Butter', 'Meadow', '100 g', 62, 68, 'package', 'butter', [], 18],
  ],
  bakery: [
    ['Artisan Sourdough', 'Bloom Bakehouse', '400 g', 149, 180, 'sandwich', 'sand', ['bestseller'], 4],
    ['Multigrain Bread', 'Bloom Bakehouse', '400 g', 55, 65, 'croissant', 'butter', ['featured'], 14],
    ['Whole Wheat Buns', 'Bloom Bakehouse', '4 pcs', 45, 55, 'croissant', 'sand', [], 16],
  ],
  eggs: [
    ['Free-Range Eggs', 'Happy Hen', '6 pcs', 78, 90, 'egg', 'sand', ['bestseller', 'featured'], 26],
    ['Country Eggs', 'Happy Hen', '6 pcs', 95, 110, 'egg', 'butter', ['local'], 12],
  ],
  rice: [
    ['Sona Masoori Rice', 'Kaveri Mills', '5 kg', 449, 520, 'wheat', 'butter', ['bestseller'], 15],
    ['Basmati Rice', 'Kaveri Mills', '1 kg', 189, 220, 'wheat', 'sand', ['featured'], 18],
    ['Little Millet', 'Sattva', '500 g', 129, 155, 'wheat', 'sage', ['gluten-free', 'new'], 10],
  ],
  flours: [
    ['Whole Wheat Atta', 'Kaveri Mills', '5 kg', 279, 320, 'wheat', 'sand', ['bestseller'], 20],
    ['Rolled Oats', 'Sattva', '1 kg', 179, 210, 'wheat', 'butter', ['high-fibre'], 14],
    ['Ragi Flour', 'Kaveri Mills', '1 kg', 89, 105, 'wheat', 'sand', ['local'], 12],
  ],
  dals: [
    ['Toor Dal', 'Kaveri Mills', '1 kg', 169, 195, 'wheat', 'butter', ['bestseller'], 18],
    ['Chana Dal', 'Kaveri Mills', '1 kg', 129, 150, 'wheat', 'sand', [], 16],
    ['Masoor Dal', 'Kaveri Mills', '1 kg', 139, 160, 'wheat', 'peach', [], 14],
  ],
  'oils-ghee': [
    ['Cold-Pressed Groundnut Oil', 'Mitti', '1 L', 249, 290, 'droplets', 'butter', ['featured'], 11],
    ['A2 Cow Ghee', 'Mitti', '500 ml', 549, 620, 'package', 'butter', ['bestseller'], 8],
    ['Virgin Coconut Oil', 'Mitti', '500 ml', 329, 380, 'droplets', 'sand', [], 9],
  ],
  spices: [
    ['Turmeric Powder', 'Sattva Spice', '200 g', 69, 85, 'sparkles', 'butter', ['bestseller'], 22],
    ['Garam Masala', 'Sattva Spice', '100 g', 79, 95, 'sparkles', 'peach', [], 18],
    ['Black Pepper', 'Sattva Spice', '100 g', 109, 130, 'sparkles', 'sand', [], 12],
    ['Rock Salt', 'Sattva Spice', '1 kg', 35, 45, 'sparkles', 'sky', [], 30],
  ],
  'tea-coffee': [
    ['Masala Chai', 'Chaiwala', '250 g', 189, 220, 'coffee', 'sand', ['bestseller'], 14],
    ['Filter Coffee', 'Chaiwala', '250 g', 229, 260, 'coffee', 'butter', ['featured'], 10],
    ['Cold Brew Coffee', 'Chaiwala', '500 ml', 149, 175, 'coffee', 'sand', ['new'], 8],
  ],
  biscuits: [
    ['Multigrain Cookies', 'Bloom Bakehouse', '200 g', 99, 120, 'cookie', 'peach', ['featured'], 13],
    ['Banana Chips', 'Chatkara', '200 g', 79, 95, 'cookie', 'butter', ['bestseller'], 20],
    ['Roasted Almonds', 'Sattva', '250 g', 349, 399, 'cookie', 'sand', ['high-protein'], 7],
    ['Savoury Mixture', 'Chatkara', '300 g', 95, 110, 'cookie', 'peach', [], 18],
  ],
  'chips-namkeen': [
    ['Masala Potato Chips', 'Chatkara', '150 g', 65, 80, 'cookie', 'butter', ['bestseller'], 25],
    ['Millet Puffs', 'Sattva', '100 g', 89, 99, 'cookie', 'sage', ['gluten-free'], 16],
    ['Roasted Chana', 'Sattva', '200 g', 75, 89, 'cookie', 'sand', ['high-protein'], 17],
  ],
  juices: [
    ['Sparkling Lime', 'Nimbu', '6 x 250 ml', 199, 240, 'cup-soda', 'mint', ['featured'], 10],
    ['Orange Juice', 'Nimbu', '1 L', 129, 150, 'citrus', 'butter', ['bestseller'], 12],
    ['Tender Coconut Water', 'Coast & Co', '1 L', 149, 175, 'droplets', 'sky', ['local'], 9],
  ],
  chocolate: [
    ['Dark Chocolate 70%', 'Cocoa & Co', '100 g', 189, 220, 'candy', 'sand', ['featured'], 15],
    ['Sea Salt Chocolate', 'Cocoa & Co', '80 g', 199, 230, 'candy', 'butter', ['new'], 11],
    ['Millet Jaggery Bar', 'Sattva', '60 g', 89, 99, 'candy', 'peach', ['gluten-free'], 18],
  ],
  breakfast: [
    ['Millet Muesli', 'Sattva', '400 g', 249, 299, 'wheat', 'butter', ['featured', 'high-fibre'], 12],
    ['Masala Oats', 'Sattva', '500 g', 149, 175, 'wheat', 'sand', ['bestseller'], 18],
    ['Granola Clusters', 'Sattva', '300 g', 219, 249, 'cookie', 'peach', [], 10],
  ],
  'noodles-pasta': [
    ['Millet Noodles', 'Sattva', '4 packs', 129, 150, 'sandwich', 'sand', ['gluten-free'], 14],
    ['Durum Penne', 'Bloom Kitchen', '500 g', 119, 140, 'sandwich', 'butter', [], 12],
    ['Rice Vermicelli', 'Kaveri Mills', '400 g', 79, 95, 'sandwich', 'peach', [], 15],
  ],
  sauces: [
    ['Tomato Pasta Sauce', 'Bloom Kitchen', '300 g', 149, 175, 'cooking-pot', 'peach', ['featured'], 13],
    ['Peanut Butter', 'Sattva', '500 g', 299, 349, 'package', 'sand', ['high-protein', 'bestseller'], 9],
    ['Coconut Chutney Mix', 'Kaveri Mills', '200 g', 89, 99, 'cooking-pot', 'sand', ['local'], 16],
  ],
  'ready-meals': [
    ['Ready Dal Tadka', 'Bloom Kitchen', '300 g', 129, 150, 'cooking-pot', 'peach', ['new'], 11],
    ['Instant Idli Mix', 'Kaveri Mills', '500 g', 99, 120, 'cooking-pot', 'sand', ['bestseller'], 14],
    ['Honey', 'Farmyard', '500 g', 299, 349, 'droplets', 'butter', [], 8],
  ],
  cleaning: [
    ['Plant-Based Dishwash', 'Mitti', '750 ml', 149, 180, 'spray', 'mint', ['featured'], 14],
    ['Lavender Floor Cleaner', 'Mitti', '1 L', 179, 210, 'spray', 'lilac', ['bestseller'], 12],
    ['Laundry Liquid', 'Mitti', '2 L', 349, 410, 'droplets', 'sky', [], 9],
    ['Neem Room Spray', 'Mitti', '200 ml', 179, 210, 'spray', 'sage', ['new'], 10],
  ],
  kitchen: [
    ['Bamboo Kitchen Towels', 'Mitti', '2 rolls', 129, 150, 'package', 'sand', [], 18],
    ['Glass Storage Jars', 'Mitti', 'Set of 3', 499, 599, 'package', 'sky', ['featured'], 6],
    ['Cotton Shopping Bags', 'Mitti', '3 pcs', 199, 250, 'shopping-bag', 'sand', ['bestseller'], 11],
  ],
  storage: [
    ['Bamboo Drawer Dividers', 'Mitti', 'Set of 4', 349, 420, 'package', 'sand', ['new'], 7],
    ['Steel Clip Set', 'Mitti', '6 pcs', 149, 180, 'package', 'sky', [], 14],
  ],
  'bath-body': [
    ['Rose Bath Soap', 'Bloom', '4 x 100 g', 159, 199, 'heart', 'blush', ['bestseller'], 20],
    ['Aloe Body Lotion', 'Bloom', '250 ml', 249, 299, 'droplets', 'mint', ['featured'], 12],
    ['Coconut Body Scrub', 'Bloom', '200 g', 299, 349, 'sparkles', 'sand', [], 8],
  ],
  hair: [
    ['Rosemary Shampoo', 'Bloom', '250 ml', 279, 320, 'droplets', 'lilac', ['bestseller'], 11],
    ['Repair Conditioner', 'Bloom', '200 ml', 249, 299, 'droplets', 'blush', [], 10],
    ['Scalp Oil', 'Bloom', '100 ml', 199, 240, 'droplets', 'sand', ['new'], 9],
  ],
  oral: [
    ['Mint Toothpaste', 'Bloom', '100 g', 89, 99, 'sparkles', 'mint', ['bestseller'], 24],
    ['Bamboo Toothbrush', 'Bloom', '2 pcs', 99, 120, 'brush', 'sage', ['featured'], 16],
    ['Alcohol-Free Mouthwash', 'Bloom', '250 ml', 149, 175, 'droplets', 'sky', [], 12],
  ],
  skin: [
    ['Neem Face Wash', 'Bloom', '100 ml', 149, 175, 'droplets', 'sage', ['bestseller'], 14],
    ['Under-Eye Serum', 'Bloom', '15 ml', 399, 499, 'sparkles', 'lilac', ['new'], 7],
    ['Sunscreen SPF 50', 'Bloom', '50 ml', 349, 399, 'sparkles', 'butter', ['featured'], 3],
  ],
  'baby-food': [
    ['Baby Oat Cereal', 'Little Sprout', '250 g', 199, 240, 'baby', 'sand', ['bestseller'], 12],
    ['Apple Puree Pouches', 'Little Sprout', '4 x 90 g', 149, 180, 'apple', 'blush', ['featured'], 14],
    ['Ragi Porridge Mix', 'Little Sprout', '200 g', 169, 199, 'baby', 'butter', ['local'], 10],
  ],
  diapers: [
    ['Plant-Based Diapers', 'Little Sprout', 'M · 32 pcs', 499, 599, 'baby', 'sky', ['bestseller'], 8],
    ['Sensitive Wipes', 'Little Sprout', '72 pcs', 129, 150, 'baby', 'mint', ['featured'], 20],
  ],
  'baby-bath': [
    ['Baby Wash', 'Little Sprout', '200 ml', 179, 210, 'droplets', 'mint', [], 13],
    ['Baby Lotion', 'Little Sprout', '200 ml', 199, 240, 'droplets', 'lilac', [], 11],
  ],
  'kids-snacks': [
    ['Kids Millet Puffs', 'Little Sprout', '100 g', 89, 99, 'cookie', 'peach', ['gluten-free'], 17],
    ['Fruit & Oat Bites', 'Little Sprout', '150 g', 119, 140, 'cookie', 'butter', ['new'], 12],
  ],
};

const departmentDescriptions: Record<string, string> = {
  produce: 'Picked for freshness and packed with care. Store in the fridge and use within a few days for the best flavour.',
  dairy: 'Chilled from the shelf to your door. Keep refrigerated and check the pack date before opening.',
  staples: 'A dependable pantry staple from a small, quality-first supplier. Store in an airtight jar away from sunlight.',
  snacks: 'An everyday treat made in small batches. Perfect for the tea tin, the lunchbox or a late-afternoon pause.',
  instant: 'A useful shortcut for busy days. Keep in the pantry and follow the pack instructions for best results.',
  home: 'A practical home essential with a thoughtful, low-waste edge. Suitable for everyday use.',
  care: 'A gentle everyday formula made for simple routines. Patch test before first use.',
  baby: 'Made for little ones and their grown-ups. Check the pack for age guidance and always supervise use.',
};

const slugCounts = new Map<string, number>();
const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const buildProduct = (category: Category, row: ProductRow, index: number): Product => {
  const [name, brand, unit, price, mrp, icon, tone, tags = [], stock = 18, description] = row;
  const base = slugify(name);
  const count = slugCounts.get(base) ?? 0;
  slugCounts.set(base, count + 1);
  const slug = count === 0 ? base : `${base}-${count + 1}`;
  return {
    id: `${category.slug}-${index + 1}`,
    slug,
    name,
    brand,
    categorySlug: category.slug,
    departmentSlug: category.departmentSlug,
    unit,
    price,
    mrp,
    rating: Number((4.1 + ((index * 7) % 8) / 10).toFixed(1)),
    reviews: 18 + ((index * 37) % 240),
    icon,
    tone,
    description: description ?? `${name} from ${brand}. ${departmentDescriptions[category.departmentSlug]}`,
    tags,
    stock,
    featured: tags.includes('featured'),
  };
};

export const products: Product[] = categories.flatMap((category) =>
  (productRows[category.slug] ?? []).map((row, index) => buildProduct(category, row, index)),
);

export const productById = (id: string) => products.find((product) => product.id === id);
export const resolveProductId = (id: string) =>
  products.some((product) => product.id === id)
    ? id
    : products.find((product) => product.publicId === id)?.id ?? id;
export const productBySlug = (slug: string) => products.find((product) => product.slug === slug);
export const categoryBySlug = (slug: string) => categories.find((category) => category.slug === slug);
export const departmentBySlug = (slug: string) => departments.find((department) => department.slug === slug);
export const productsByCategory = (slug: string) => products.filter((product) => product.categorySlug === slug);
export const productsByDepartment = (slug: string) => products.filter((product) => product.departmentSlug === slug);
export const featuredProducts = products.filter((product) => product.featured);
export const dealProducts = [...products]
  .filter((product) => product.mrp > product.price)
  .sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp)
  .slice(0, 10);

export const brands = [
  { name: 'Kaveri Mills', note: 'Grains with a conscience', tone: 'butter' as Tone },
  { name: 'Meadow', note: 'Everyday dairy, done well', tone: 'sky' as Tone },
  { name: 'Green Patch', note: 'Local produce, picked close', tone: 'sage' as Tone },
  { name: 'Sattva', note: 'Millets and modern staples', tone: 'sand' as Tone },
  { name: 'Bloom', note: 'Kind, simple personal care', tone: 'blush' as Tone },
  { name: 'Mitti', note: 'A cleaner home, gently', tone: 'mint' as Tone },
];

export const stores: Store[] = [
  {
    id: 'blr-indiranagar',
    name: 'Daily Basket Indiranagar',
    area: 'Indiranagar',
    city: 'Bengaluru',
    address: '12, 100 Feet Road, Indiranagar, Bengaluru',
    pincode: '560038',
    distanceKm: 1.2,
    slots: ['Ready in 30 min', 'Today · 5–8 pm', 'Tomorrow · 9 am–12 pm'],
  },
  {
    id: 'blr-koramangala',
    name: 'Daily Basket Koramangala',
    area: 'Koramangala',
    city: 'Bengaluru',
    address: '4th Block, 80 Feet Road, Koramangala, Bengaluru',
    pincode: '560034',
    distanceKm: 3.4,
    slots: ['Ready in 30 min', 'Today · 6–9 pm', 'Tomorrow · 10 am–1 pm'],
  },
  {
    id: 'blr-whitefield',
    name: 'Daily Basket Whitefield',
    area: 'Whitefield',
    city: 'Bengaluru',
    address: 'Palm Meadows Road, Whitefield, Bengaluru',
    pincode: '560066',
    distanceKm: 12.8,
    slots: ['Ready in 45 min', 'Today · 4–7 pm', 'Tomorrow · 9 am–12 pm'],
  },
  {
    id: 'blr-jayanagar',
    name: 'Daily Basket Jayanagar',
    area: 'Jayanagar',
    city: 'Bengaluru',
    address: '11th Main Road, 4th Block, Jayanagar, Bengaluru',
    pincode: '560041',
    distanceKm: 5.1,
    slots: ['Ready in 30 min', 'Today · 5–8 pm', 'Tomorrow · 9 am–12 pm'],
  },
  {
    id: 'chn-alwarpet',
    name: 'Daily Basket Alwarpet',
    area: 'Alwarpet',
    city: 'Chennai',
    address: 'TTK Road, Alwarpet, Chennai',
    pincode: '600018',
    distanceKm: 2.6,
    slots: ['Ready in 40 min', 'Today · 5–8 pm', 'Tomorrow · 9 am–12 pm'],
  },
  {
    id: 'hyd-jubilee',
    name: 'Daily Basket Jubilee Hills',
    area: 'Jubilee Hills',
    city: 'Hyderabad',
    address: 'Road No. 36, Jubilee Hills, Hyderabad',
    pincode: '500033',
    distanceKm: 4.3,
    slots: ['Ready in 40 min', 'Today · 6–9 pm', 'Tomorrow · 10 am–1 pm'],
  },
];

export const serviceablePincodes = stores.map((store) => store.pincode);

export const storeById = (id: string) => stores.find((store) => store.id === id);

export const coupons: Coupon[] = [
  { code: 'FRESH10', label: '10% off your basket', kind: 'percent', value: 10, minOrder: 399, maxDiscount: 100 },
  { code: 'BASKET50', label: '₹50 off over ₹599', kind: 'flat', value: 50, minOrder: 599 },
  { code: 'FREESHIP', label: 'Free delivery', kind: 'shipping', value: 0, minOrder: 0 },
];

export const deliverySlots = [
  'Express · 45 min',
  'Today · 4–7 pm',
  'Today · 7–10 pm',
  'Tomorrow · 8–11 am',
  'Tomorrow · 12–3 pm',
];

export const pickupSlots = ['Ready in 30 min', 'Today · 5–8 pm', 'Tomorrow · 9 am–12 pm'];

export const recipes: Recipe[] = [
  {
    slug: 'millet-roast-bowl',
    title: 'Millet & roast veg bowl',
    subtitle: 'A warm, grain-forward bowl for a slow evening.',
    time: '25 min',
    serves: 'Serves 2',
    icon: 'salad',
    tone: 'sage',
    tags: ['vegetarian', 'gluten-free'],
    ingredients: ['1 cup cooked little millet', '1 carrot, sliced', '1 cup broccoli florets', '2 tbsp peanut butter', '1 lime', 'Chilli flakes and salt'],
    steps: ['Roast the carrot and broccoli at 220°C for 18 minutes.', 'Whisk peanut butter, lime and a splash of warm water.', 'Fold the millet through the vegetables and finish with the dressing.'],
  },
  {
    slug: 'overnight-oats',
    title: 'Overnight oats, three ways',
    subtitle: 'Make one jar tonight; thank yourself tomorrow.',
    time: '10 min + overnight',
    serves: 'Serves 2',
    icon: 'wheat',
    tone: 'butter',
    tags: ['breakfast', 'high-fibre'],
    ingredients: ['1 cup rolled oats', '1 cup milk of choice', '2 tbsp yogurt', '1 tbsp honey', 'Fruit and nuts to finish'],
    steps: ['Stir the oats, milk, yogurt and honey together.', 'Divide into jars and chill overnight.', 'Top with fruit and nuts before eating.'],
  },
  {
    slug: 'paneer-tikka-wrap',
    title: 'Paneer tikka wrap',
    subtitle: 'A quick lunch with a little char and crunch.',
    time: '20 min',
    serves: 'Serves 2',
    icon: 'sandwich',
    tone: 'peach',
    tags: ['vegetarian', 'high-protein'],
    ingredients: ['200 g paneer, cubed', '2 tbsp yogurt', '1 tsp garam masala', '2 whole wheat wraps', 'Sliced onion and mint chutney'],
    steps: ['Marinate the paneer in yogurt and spices for 10 minutes.', 'Sear in a hot pan until lightly charred.', 'Warm the wraps and layer with paneer, onion and chutney.'],
  },
];

export const recipeBySlug = (slug: string) => recipes.find((recipe) => recipe.slug === slug);

export const faqs: Faq[] = [
  { category: 'Ordering', question: 'How do I place an order?', answer: 'Choose delivery or pickup, add items to your basket, then head to checkout. Sign in with your phone, pick an address or store, choose a slot and confirm. This demo does not charge real money.' },
  { category: 'Ordering', question: 'Do you deliver to my area?', answer: 'Delivery is available around each Daily Basket store. Enter your pincode in the fulfilment chooser to check. If we are not there yet, you can still choose pickup.' },
  { category: 'Ordering', question: 'Can I switch between delivery and pickup?', answer: 'Yes. Open the location control in the header and choose the other mode. Your basket stays with you; the delivery fee and available slots update.' },
  { category: 'Delivery & pickup', question: 'When will my order arrive?', answer: 'Pick the slot that suits you at checkout. Express delivery is shown when the store has capacity. Pickup orders are usually ready in 30 minutes.' },
  { category: 'Delivery & pickup', question: 'Can I change my slot after ordering?', answer: 'In this demo, an order can be cancelled from its detail page before it is packed. A real store would let support move a slot up to four hours before the window.' },
  { category: 'Delivery & pickup', question: 'What should I bring for pickup?', answer: 'Bring your order number and phone. You can bring your own bag or add a reusable bag at the store. We will hold the order for two hours after the slot starts.' },
  { category: 'Payments', question: 'What payment methods can I use?', answer: 'The demo supports UPI, card, net banking and cash on delivery. All online payments are simulated and clearly labelled; no card details are collected or stored.' },
  { category: 'Payments', question: 'Is there a delivery fee?', answer: 'Delivery is free over ₹499. Below that, a ₹39 fee applies. Pickup is always free. A small handling fee is shown in the cart summary.' },
  { category: 'Payments', question: 'How do coupons work?', answer: 'Enter a code in the cart or at checkout. The minimum order and discount are shown before you apply it. Only one coupon can be used per order.' },
  { category: 'Payments', question: 'Do you accept cash on delivery?', answer: 'Yes, cash on delivery is available for eligible orders. In a real store, a maximum order value and serviceability check would apply.' },
  { category: 'Returns', question: 'How do returns work?', answer: 'If something is not right, tell us at delivery or request a return from the order page within 24 hours for fresh items and 7 days for dry goods. Some categories, including personal care and frozen food, cannot be returned.' },
  { category: 'Returns', question: 'When will I get my refund?', answer: 'Approved refunds go back to the original payment method. Card refunds can take 5–15 business days depending on the bank. Demo orders do not move real money.' },
  { category: 'Account', question: 'How do I update my profile?', answer: 'Open Account, then Personal Details. You can change your name and email. Your phone number is the sign-in identity and stays fixed in this demo.' },
  { category: 'Account', question: 'What are Basket Points?', answer: 'Basket Points are a demo loyalty balance. You earn 2 points for every ₹100 spent and can see the balance under Account → Rewards. Points are not redeemable for real value.' },
];

export const faqCategories = [...new Set(faqs.map((faq) => faq.category))];

export const heroSlides = [
  {
    kicker: 'The everyday shop',
    title: 'Good food. Good mood.',
    body: 'Fresh produce, pantry staples and the small things that make a week run smoothly.',
    cta: 'Shop the market',
    href: '/category/fresh-vegetables',
    aside: 'Free delivery over ₹499',
  },
  {
    kicker: 'New this week',
    title: 'A pantry with a point of view.',
    body: 'Millets, cold-pressed oils and small-batch staples from people who care how things are made.',
    cta: 'Meet the makers',
    href: '/search?q=millet',
    aside: 'Small brands, big flavour',
  },
  {
    kicker: 'Pickup, your way',
    title: 'Skip the queue. Keep the ritual.',
    body: 'Order before 4 pm and collect from your neighbourhood store the same evening.',
    cta: 'Choose a store',
    href: '/stores',
    aside: 'Ready in 30 minutes',
  },
];

function replaceContents<T>(target: T[], source?: T[]): void {
  if (!Array.isArray(source) || source.length === 0) return;
  target.splice(0, target.length, ...source);
}

export interface CatalogSnapshot {
  products?: Product[];
  categories?: Category[];
  departments?: Department[];
  stores?: Store[];
  coupons?: Coupon[];
}

/**
 * Replaces the static demo catalog in place with the live backend catalogue.
 * Empty or missing collections keep the bundled fallback data.
 */
export function hydrateCatalog(snapshot: CatalogSnapshot): void {
  replaceContents(departments, snapshot.departments);
  replaceContents(categories, snapshot.categories);
  replaceContents(products, snapshot.products);
  replaceContents(stores, snapshot.stores);
  replaceContents(coupons, snapshot.coupons);

  serviceablePincodes.splice(0, serviceablePincodes.length, ...stores.map((store) => store.pincode));

  featuredProducts.splice(0, featuredProducts.length, ...products.filter((product) => product.featured));

  const deals = [...products]
    .filter((product) => product.mrp > product.price)
    .sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp)
    .slice(0, 10);
  dealProducts.splice(0, dealProducts.length, ...deals);
}
