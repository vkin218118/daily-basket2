const fs = require('fs');
const path = require('path');
const vm = require('vm');

const config = require('../config/env');
const { connectDB, getDB, closeDB } = require('../config/db');
const { hashPassword } = require('../utils/passwords');

const DATA_FILE = path.join(__dirname, '..', '..', 'frontend', 'src', 'data.ts');

/**
 * Extract a JavaScript literal (array or object) from the frontend's data.ts.
 * The literals contain only plain strings, numbers, booleans and nested
 * arrays/objects, so evaluating them in an empty VM context is safe.
 */
function extractLiteral(source, marker, openChar, closeChar) {
  const markerIndex = source.indexOf(marker);
  if (markerIndex === -1) throw new Error(`Could not find "${marker}" in frontend/src/data.ts`);

  // Skip past the type annotation (`Category[]`, etc.) and start at the
  // literal on the right-hand side of the assignment.
  const assignmentIndex = source.indexOf('=', markerIndex + marker.length);
  const searchStart = assignmentIndex === -1 ? markerIndex + marker.length : assignmentIndex + 1;
  const openIndex = source.indexOf(openChar, searchStart);
  if (openIndex === -1) throw new Error(`Could not find opening "${openChar}" for "${marker}"`);

  let depth = 0;
  let quote = null;
  let escaped = false;

  for (let index = openIndex; index < source.length; index += 1) {
    const char = source[index];

    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = null;
      continue;
    }

    if (char === '"' || char === "'" || char === '`') {
      quote = char;
      continue;
    }

    if (char === openChar) depth += 1;
    if (char === closeChar) {
      depth -= 1;
      if (depth === 0) return source.slice(openIndex, index + 1);
    }
  }

  throw new Error(`Unbalanced literal for "${marker}"`);
}

function parse(source, marker, openChar, closeChar) {
  const literal = extractLiteral(source, marker, openChar, closeChar);
  return vm.runInNewContext(`(${literal})`, Object.create(null), { timeout: 2000 });
}

const slugify = (value) =>
  String(value)
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const departmentDescriptions = {
  produce: 'Picked for freshness and packed with care. Store in the fridge and use within a few days for the best flavour.',
  dairy: 'Chilled from the shelf to your door. Keep refrigerated and check the pack date before opening.',
  staples: 'A dependable pantry staple from a small, quality-first supplier. Store in an airtight jar away from sunlight.',
  snacks: 'An everyday treat made in small batches. Perfect for the tea tin, the lunchbox or a late-afternoon pause.',
  instant: 'A useful shortcut for busy days. Keep in the pantry and follow the pack instructions for best results.',
  home: 'A practical home essential with a thoughtful, low-waste edge. Suitable for everyday use.',
  care: 'A gentle everyday formula made for simple routines. Patch test before first use.',
  baby: 'Made for little ones and their grown-ups. Check the pack for age guidance and always supervise use.',
};

function buildProducts(categories, productRows) {
  const slugCounts = new Map();
  const products = [];

  for (const category of categories) {
    const rows = productRows[category.slug] || [];
    rows.forEach((row, index) => {
      const [name, brand, unit, price, mrp, icon, tone, tags = [], stock = 18, description] = row;
      const base = slugify(name);
      const count = slugCounts.get(base) || 0;
      slugCounts.set(base, count + 1);
      const slug = count === 0 ? base : `${base}-${count + 1}`;

      products.push({
        publicId: `${category.slug}-${index + 1}`,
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
        description: description || `${name} from ${brand}. ${departmentDescriptions[category.departmentSlug] || ''}`.trim(),
        tags,
        stock,
        featured: tags.includes('featured'),
      });
    });
  }

  return products;
}

async function upsertSeedCollection(collectionName, documents, keyField) {
  if (!documents.length) return 0;
  const now = new Date();
  const db = getDB();

  const operations = documents.map((document) => ({
    updateOne: {
      filter: { [keyField]: document[keyField] },
      update: { $setOnInsert: { ...document, createdAt: now, updatedAt: now } },
      upsert: true,
    },
  }));

  await db.collection(collectionName).bulkWrite(operations, { ordered: false });
  return documents.length;
}

async function ensureAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const plain = process.env.ADMIN_PASSWORD || '';

  if (!email || !plain) {
    console.log('Admin seed skipped (ADMIN_EMAIL / ADMIN_PASSWORD not set).');
    return;
  }
  if (plain.length < 8) {
    console.warn('Admin seed skipped: ADMIN_PASSWORD must be at least 8 characters.');
    return;
  }

  const users = getDB().collection('users');
  const existing = await users.findOne({ email });

  if (existing) {
    if (existing.role !== 'admin') {
      await users.updateOne({ _id: existing._id }, { $set: { role: 'admin', updatedAt: new Date() } });
    }
    console.log(`Admin ready: ${email}`);
    return;
  }

  const now = new Date();
  const passwordHash = await hashPassword(plain);
  await users.insertOne({
    name: 'Store Admin',
    email,
    passwordHash,
    role: 'admin',
    dob: '',
    gender: '',
    addresses: [],
    createdAt: now,
    updatedAt: now,
  });
  console.log(`Admin created: ${email}`);
}

async function main() {
  if (!fs.existsSync(DATA_FILE)) {
    throw new Error(`Frontend data file not found at ${DATA_FILE}`);
  }

  const source = fs.readFileSync(DATA_FILE, 'utf8');
  const departments = parse(source, 'export const departments', '[', ']');
  const categories = parse(source, 'export const categories', '[', ']');
  const stores = parse(source, 'export const stores', '[', ']');
  const productRows = parse(source, 'const productRows', '{', '}');
  const products = buildProducts(categories, productRows);

  await connectDB(config.mongoUri);

  const departmentCount = await upsertSeedCollection('departments', departments, 'slug');
  const categoryCount = await upsertSeedCollection('categories', categories, 'slug');
  const storeCount = await upsertSeedCollection('stores', stores, 'id');
  const productCount = await upsertSeedCollection('products', products, 'slug');

  await ensureAdmin();

  console.log(`Seed complete: ${departmentCount} departments, ${categoryCount} categories, ${productCount} products, ${storeCount} stores.`);
  await closeDB();
}

module.exports = { DATA_FILE };

if (require.main === module) main().catch(async (error) => {
  console.error('Seed failed:', error.message);
  try {
    await closeDB();
  } catch {
    // ignore
  }
  process.exit(1);
});
