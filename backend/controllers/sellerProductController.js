const { stockFilter, staleStock } = require('../utils/stockGuard');
const productModel = require('../models/product');
const { serializeSellerProduct } = require('../utils/serializers');
const { badRequest, conflict, forbidden, notFound } = require('../utils/errors');
const { pagination, string, oneOf, slugify } = require('../utils/validate');
const { buildProductValues, uniqueSlug } = require('./productController');
const { resolveStoreIds } = require('../middleware/auth');
const { assertImageRefs } = require('../utils/imageRefs');

function pickShop(req, requestedStoreId) {
  const storeId = requestedStoreId || req.shops[0]?.id;
  if (!storeId) throw forbidden('No active shop is linked to this account');
  const shop = req.shops.find((entry) => entry.id === storeId);
  if (!shop) throw forbidden('You do not have access to that shop');
  return shop;
}

async function listProducts(req, res) {
  const { page, limit, skip } = pagination(req.query);
  const storeIds = resolveStoreIds(req, req.query.storeId);
  const search = string(req.query.search || req.query.q, 'search', { max: 100 });
  const status = oneOf(req.query.status, 'status', ['active', 'inactive', 'low_stock', 'out_of_stock', 'archived', 'all']);
  const category = string(req.query.category, 'category', { max: 80 });

  const result = await productModel.listSellerProducts({
    storeIds,
    search,
    status,
    category,
    skip,
    limit,
  });

  return res.status(200).json({
    success: true,
    items: result.items.map(serializeSellerProduct),
    total: result.total,
    page,
    limit,
    pages: Math.ceil(result.total / limit) || 0,
  });
}

async function getProduct(req, res) {
  const storeIds = resolveStoreIds(req, req.query.storeId);
  const product = await productModel.findSellerProduct(req.params.idOrSlug, storeIds);
  if (!product) throw notFound('Product not found in your shop');
  return res.status(200).json({ success: true, product: serializeSellerProduct(product) });
}

async function createProduct(req, res) {
  const shop = pickShop(req, req.body.storeId);
  const values = await buildProductValues(req.body);
  assertImageRefs(values);

  values.description = values.description || `${values.name} from ${values.brand}.`;
  values.rating = values.rating ?? 0;
  values.reviews = values.reviews ?? 0;
  values.stock = values.stock ?? 0;
  values.icon = values.icon || 'package';
  values.tone = values.tone || 'sage';
  values.tags = values.tags || [];
  values.featured = values.featured === true;
  values.slug = await uniqueSlug(values.slug || slugify(values.name));
  values.storeId = shop.id;
  values.storeName = shop.name;
  values.active = values.active !== false;
  values.archived = false;
  values.imageUrl = values.imageUrl || '';
  values.images = values.images || (values.imageUrl ? [values.imageUrl] : []);

  const product = await productModel.createProduct(values);
  return res.status(201).json({ success: true, product: serializeSellerProduct(product) });
}

async function updateProduct(req, res) {
  const storeIds = resolveStoreIds(req, req.query.storeId);
  const current = await productModel.findSellerProduct(req.params.idOrSlug, storeIds);
  if (!current) throw notFound('Product not found in your shop');

  const values = await buildProductValues(req.body, { partial: true });
  if (!Object.keys(values).length) throw badRequest('No supported fields were provided');
  assertImageRefs(values);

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
  if (values.imageUrl !== undefined && !values.images) {
    values.images = values.imageUrl ? [values.imageUrl] : [];
  }

  const updated = await productModel.updateSellerProduct(
    req.params.idOrSlug, storeIds, values, stockFilter(req.body, values));
  if (!updated) {
    if (values.stock !== undefined) throw staleStock();
    throw notFound('Product not found in your shop');
  }
  return res.status(200).json({ success: true, product: serializeSellerProduct(updated) });
}

async function archiveProduct(req, res) {
  const storeIds = resolveStoreIds(req, req.query.storeId);
  const current = await productModel.findSellerProduct(req.params.idOrSlug, storeIds);
  if (!current) throw notFound('Product not found in your shop');

  const archived = await productModel.archiveSellerProduct(req.params.idOrSlug, storeIds);
  return res.status(200).json({
    success: true,
    message: 'Product archived. Existing orders are unchanged.',
    product: serializeSellerProduct(archived),
  });
}

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  archiveProduct,
  pickShop,
  assertImageRefs,
};
