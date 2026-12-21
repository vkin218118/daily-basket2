const storeModel = require('../models/store');
const { serializeStore } = require('../utils/serializers');
const { notFound } = require('../utils/errors');

async function listStores(req, res) {
  const stores = await storeModel.listStores();
  return res.status(200).json({
    success: true,
    count: stores.length,
    stores: stores.map(serializeStore),
  });
}

async function getStore(req, res) {
  const store = await storeModel.findStore(req.params.id);
  if (!store) throw notFound('Store not found');
  return res.status(200).json({ success: true, store: serializeStore(store) });
}

module.exports = { listStores, getStore };
