const express = require('express');
const { getDB } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { notFound } = require('../utils/errors');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const departments = await getDB().collection('departments').find({}).sort({ name: 1 }).toArray();
  res.status(200).json({
    success: true,
    count: departments.length,
    departments: departments.map(({ _id, ...rest }) => rest),
  });
}));

router.get('/:slug', asyncHandler(async (req, res) => {
  const department = await getDB().collection('departments').findOne({ slug: req.params.slug });
  if (!department) throw notFound('Department not found');
  const { _id, ...rest } = department;
  res.status(200).json({ success: true, department: rest });
}));

module.exports = router;
