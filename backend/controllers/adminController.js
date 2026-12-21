const storeModel = require('../models/store');
const { serializeSellerStore } = require('../utils/serializers');
const { oneOf } = require('../utils/validate');
const { notFound } = require('../utils/errors');

async function listShops(req, res) {
  const status = oneOf(req.query.status, 'status', ['active', 'pending', 'suspended']);
  const shops = await storeModel.listForAdmin(status);
  return res.status(200).json({
    success: true,
    shops: shops.map(serializeSellerStore),
  });
}

async function updateShopStatus(req, res) {
  const status = oneOf(req.body.status, 'status', ['active', 'pending', 'suspended'], { required: true });
  const shop = await storeModel.findStoreAny(req.params.storeId);
  if (!shop) throw notFound('Shop not found');

  const updated = await storeModel.updateStore(shop.id, { status });
  return res.status(200).json({ success: true, shop: serializeSellerStore(updated) });
}

module.exports = { listShops, updateShopStatus };
