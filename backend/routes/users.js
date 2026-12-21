const express = require('express');
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate);

router.get('/me', asyncHandler(userController.getProfile));
router.patch('/me', asyncHandler(userController.updateProfile));

router.get('/me/addresses', asyncHandler(userController.listAddresses));
router.post('/me/addresses', asyncHandler(userController.addAddress));
router.patch('/me/addresses/:addressId', asyncHandler(userController.updateAddress));
router.delete('/me/addresses/:addressId', asyncHandler(userController.deleteAddress));

module.exports = router;
