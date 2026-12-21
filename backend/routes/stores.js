const express = require('express');
const storeController = require('../controllers/storeController');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(storeController.listStores));
router.get('/:id', asyncHandler(storeController.getStore));

module.exports = router;
