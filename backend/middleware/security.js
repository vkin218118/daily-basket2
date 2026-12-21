const rateLimit = require('express-rate-limit');
const { assertSafePayload } = require('../utils/validate');
const config = require('../config/env');

function rejectUnsafePayload(req, res, next) {
  try {
    assertSafePayload(req.body, 'body');
    assertSafePayload(req.query, 'query');
    next();
  } catch (error) {
    next(error);
  }
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => config.isTest,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

const writeLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => config.isTest,
  message: { success: false, message: 'Too many requests. Please slow down.' },
});

module.exports = { rejectUnsafePayload, authLimiter, writeLimiter };
