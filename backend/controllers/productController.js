const { stockFilter, staleStock } = require('../utils/stockGuard');
const { assertImageRefs } = require('../utils/imageRefs');
const productModel = require('../models/product');
const categoryModel = require('../models/category');
const { serializeProduct } = require('../utils/serializers');
const { badRequest, conflict, notFound } = require('../utils/errors');
const {
  string,
  money,
  integer,
  boolean,
  oneOf,
  pagination,
  slugify,
} = require('../utils/validate');

const SORT_KEYS = ['newest', 'price_asc', 'price_desc', 'rating_desc', 'name_asc'];

async function listProducts(req, res) {
  const { page, limit, skip } = pagination(req.query);

  const filters = {
    search: string(req.query.search || req.query.q, 'search', { max: 100 }),
    category: string(req.query.category, 'category', { max: 80 }),
    department: string(req.query.department, 'department', { max: 80 }),
    tag: string(req.query.tag, 'tag', { max: 40 }),
    featured: boolean(req.query.featured, 'featured'),
    minPrice: req.query.minPrice !== undefined ? money(req.query.minPrice, 'minPrice') : undefined,
    maxPrice: req.query.maxPrice !== undefined ? money(req.query.maxPrice, 'maxPrice') : undefined,
    sort: oneOf(req.query.sort, 'sort', SORT_KEYS) || 'newest',
  };

  const result = await productModel.listProducts(filters, { page, limit, skip });
  return res.status(200).json({
    success: true,
    ...result,
    items: result.items.map(serializeProduct),
  });
}

async function getProduct(req, res) {
  const product = await productModel.findByIdOrSlug(req.params.idOrSlug);
  if (!await productModel.isPurchasable(product)) throw notFound('Product not found');
  return res.status(200).json({ success: true, product: serializeProduct(product) });
}

function readTags(value) {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) throw badRequest('tags must be an array of strings');
  if (value.length > 20) throw badRequest('tags cannot contain more than 20 entries');
  return value.map((tag) => string(tag, 'tag', { max: 30, required: true }));
}

async function buildProductValues(body, { partial = false } = {}) {
  const values = {};

  if (!partial || body.name !== undefined) {
    values.name = string(body.name, 'name', { min: 2, max: 120, required: true });
  }
  if (!partial || body.brand !== undefined) {
    values.brand = string(body.brand, 'brand', { min: 1, max: 80, required: true });
  }
  if (!partial || body.categorySlug !== undefined) {
    values.categorySlug = string(body.categorySlug, 'categorySlug', { max: 80, required: true });
    const category = await categoryModel.findBySlug(values.categorySlug);
    if (!category) throw badRequest('categorySlug does not match an existing category');
    values.departmentSlug = category.departmentSlug;
  }
  if (body.departmentSlug !== undefined && values.categorySlug === undefined) {
    values.departmentSlug = string(body.departmentSlug, 'departmentSlug', { max: 80 });
  }

  if (!partial || body.unit !== undefined) {
    values.unit = string(body.unit, 'unit', { max: 40, required: true });
  }
  if (!partial || body.price !== undefined) {
    values.price = money(body.price, 'price', { required: true, min: 0.01 });
  }
  if (!partial || body.mrp !== undefined) {
    values.mrp = money(body.mrp, 'mrp', { required: true, min: 0 });
    if (values.price !== undefined && values.mrp < values.price) {
      throw badRequest('mrp cannot be lower than price');
    }
  }
  if (body.stock !== undefined) values.stock = integer(body.stock, 'stock', { min: 0, max: 1000000 });
  if (body.rating !== undefined) values.rating = money(body.rating, 'rating', { min: 0 });
  if (body.reviews !== undefined) values.reviews = integer(body.reviews, 'reviews', { min: 0, max: 1000000 });
  if (body.icon !== undefined) values.icon = string(body.icon, 'icon', { max: 40 }) || 'package';
  if (body.tone !== undefined) values.tone = string(body.tone, 'tone', { max: 20 }) || 'sage';
  if (body.description !== undefined) {
    values.description = string(body.description, 'description', { max: 2000 }) || '';
  }
  if (body.tags !== undefined) values.tags = readTags(body.tags);
  if (body.featured !== undefined) values.featured = boolean(body.featured, 'featured');
  if (body.slug !== undefined) values.slug = slugify(string(body.slug, 'slug', { max: 140, required: true }));
  if (body.cost !== undefined) {
    values.cost = body.cost === null || body.cost === '' ? null : money(body.cost, 'cost', { min: 0 });
    values.costUpdatedAt = new Date();
  }
  if (body.imageUrl !== undefined) {
    values.imageUrl = string(body.imageUrl, 'imageUrl', { max: 500 }) || '';
  }
  if (body.images !== undefined) {
    if (!Array.isArray(body.images)) throw badRequest('images must be an array of image URLs');
    if (body.images.length > 5) throw badRequest('A product can have at most 5 images');
    values.images = body.images
      .map((image) => string(image, 'image', { max: 500, required: true }))
      .filter(Boolean);
  }
  if (body.active !== undefined) values.active = boolean(body.active, 'active');

  return values;
}

async function uniqueSlug(baseSlug) {
  let slug = baseSlug;
  let counter = 2;
  // eslint-disable-next-line no-await-in-loop
  while (await productModel.findBySlug(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }
  return slug;
}

async function createProduct(req, res) {
  const values = await buildProductValues(req.body);
  assertImageRefs(values);

  if (!values.description) {
    values.description = `${values.name} from ${values.brand}.`;
  }
  values.rating = values.rating ?? 0;
  values.reviews = values.reviews ?? 0;
  values.stock = values.stock ?? 0;
  values.icon = values.icon || 'package';
  values.tone = values.tone || 'sage';
  values.tags = values.tags || [];
  values.featured = values.featured ?? values.tags.includes('featured');
  values.slug = await uniqueSlug(values.slug || slugify(values.name));

  const product = await productModel.createProduct(values);
  return res.status(201).json({ success: true, product: serializeProduct(product) });
}

async function updateProduct(req, res) {
  const current = await productModel.findByIdOrSlug(req.params.idOrSlug);
  if (!current) throw notFound('Product not found');

  const values = await buildProductValues(req.body, { partial: true });
  if (!Object.keys(values).length) throw badRequest('No supported fields were provided');

  if (values.price !== undefined && values.mrp === undefined && values.price > current.mrp) {
    throw badRequest('price cannot be higher than the existing mrp');
  }
  if (values.mrp !== undefined && values.price === undefined && values.mrp < current.price) {
    throw badRequest('mrp cannot be lower than the existing price');
  }
  if (values.slug && values.slug !== current.slug) {
    const duplicate = await productModel.findBySlug(values.slug);
    if (duplicate) throw conflict('A product with that slug already exists');
  }

  assertImageRefs(values);
  const updated = await productModel.updateProduct(
    req.params.idOrSlug, values, stockFilter(req.body, values));
  if (!updated) throw values.stock !== undefined ? staleStock() : notFound('Product not found');
  return res.status(200).json({ success: true, product: serializeProduct(updated) });
}

async function deleteProduct(req, res) {
  const current = await productModel.findByIdOrSlug(req.params.idOrSlug);
  if (!current) throw notFound('Product not found');

  await productModel.deleteProduct(req.params.idOrSlug);
  return res.status(200).json({ success: true, message: 'Product deleted' });
}

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  buildProductValues,
  uniqueSlug,
};
