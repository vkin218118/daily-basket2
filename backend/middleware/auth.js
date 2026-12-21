const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');
const storeModel = require('../models/store');
const { verifyToken } = require('../utils/tokens');
const { unauthorized, forbidden } = require('../utils/errors');

function readBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

async function loadUserFromToken(req) {
  const token = readBearerToken(req);
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload.sub || !ObjectId.isValid(payload.sub)) {
    throw unauthorized('Your session is invalid or has expired');
  }

  const user = await getDB().collection('users').findOne({ _id: new ObjectId(payload.sub) });
  if (!user) throw unauthorized('Your account could not be found');
  return user;
}

async function authenticate(req, res, next) {
  try {
    const user = await loadUserFromToken(req);
    if (!user) throw unauthorized('Authentication required');
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

async function optionalAuth(req, res, next) {
  try {
    req.user = (await loadUserFromToken(req)) || null;
    next();
  } catch {
    req.user = null;
    next();
  }
}

function requireAdmin(req, res, next) {
  if (!req.user) return next(unauthorized('Authentication required'));
  if (req.user.role !== 'admin') return next(forbidden('Administrator access required'));
  return next();
}

async function requireSellerRole(req, res, next) {
  try {
    if (!req.user) throw unauthorized('Authentication required');
    if (!['seller', 'admin'].includes(req.user.role)) {
      throw forbidden('Shop owner access required');
    }
    const shops = await storeModel.listByOwner(req.user._id, { includeInactive: true });
    if (!shops.length) throw forbidden('No shop is linked to this account');
    req.shops = shops.filter((shop) => !shop.status || shop.status === 'active');
    req.allShops = shops;
    if (!req.shops.length) throw forbidden('Your shop is not active yet');
    next();
  } catch (error) {
    next(error);
  }
}

function resolveStoreIds(req, requestedStoreId) {
  const shops = req.shops || [];
  if (requestedStoreId) {
    const match = shops.find((shop) => shop.id === requestedStoreId);
    if (!match) throw forbidden('You do not have access to that shop');
    return [match.id];
  }
  return shops.map((shop) => shop.id);
}

module.exports = {
  authenticate,
  optionalAuth,
  requireAdmin,
  requireSellerRole,
  resolveStoreIds,
};
