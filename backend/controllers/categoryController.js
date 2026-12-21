const categoryModel = require('../models/category');
const productModel = require('../models/product');
const { serializeCategory } = require('../utils/serializers');
const { badRequest, conflict, notFound } = require('../utils/errors');
const { string, slugify } = require('../utils/validate');

async function listCategories(req, res) {
  const categories = await categoryModel.listCategories();
  return res.status(200).json({
    success: true,
    count: categories.length,
    categories: categories.map(serializeCategory),
  });
}

async function getCategory(req, res) {
  const category = await categoryModel.findBySlug(req.params.slug);
  if (!category) throw notFound('Category not found');
  return res.status(200).json({ success: true, category: serializeCategory(category) });
}

function readCategory(body, { partial = false } = {}) {
  const values = {};

  if (!partial || body.name !== undefined) {
    values.name = string(body.name, 'name', { min: 2, max: 80, required: true });
  }
  if (!partial || body.departmentSlug !== undefined) {
    values.departmentSlug = string(body.departmentSlug, 'departmentSlug', { max: 60, required: true });
  }
  if (body.icon !== undefined) values.icon = string(body.icon, 'icon', { max: 40 }) || 'package';
  if (body.blurb !== undefined) values.blurb = string(body.blurb, 'blurb', { max: 240 }) || '';
  if (body.tone !== undefined) values.tone = string(body.tone, 'tone', { max: 20 }) || 'sage';
  if (body.slug !== undefined) {
    values.slug = slugify(string(body.slug, 'slug', { max: 80, required: true }));
  }

  return values;
}

async function createCategory(req, res) {
  const values = readCategory(req.body);
  const slug = values.slug || slugify(values.name);

  const existing = await categoryModel.findBySlug(slug);
  if (existing) throw conflict('A category with that slug already exists');

  const category = await categoryModel.createCategory({ ...values, slug });
  return res.status(201).json({ success: true, category: serializeCategory(category) });
}

async function updateCategory(req, res) {
  const current = await categoryModel.findBySlug(req.params.slug);
  if (!current) throw notFound('Category not found');

  const values = readCategory(req.body, { partial: true });
  if (!Object.keys(values).length) throw badRequest('No supported fields were provided');

  if (values.slug && values.slug !== current.slug) {
    const duplicate = await categoryModel.findBySlug(values.slug);
    if (duplicate) throw conflict('A category with that slug already exists');
  }

  const updated = await categoryModel.updateCategory(req.params.slug, values);
  return res.status(200).json({ success: true, category: serializeCategory(updated) });
}

async function deleteCategory(req, res) {
  const current = await categoryModel.findBySlug(req.params.slug);
  if (!current) throw notFound('Category not found');

  const productCount = await productModel.countByCategory(current.slug);
  if (productCount > 0) {
    throw conflict(`This category still has ${productCount} product(s). Move or delete them first.`);
  }

  await categoryModel.deleteCategory(current.slug);
  return res.status(200).json({ success: true, message: 'Category deleted' });
}

module.exports = { listCategories, getCategory, createCategory, updateCategory, deleteCategory };
