const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { unauthorized } = require('./errors');

function signToken(user) {
  return jwt.sign(
    { sub: String(user._id), role: user.role || 'customer' },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn },
  );
}

function verifyToken(token) {
  try {
    return jwt.verify(token, config.jwtSecret);
  } catch {
    throw unauthorized('Your session is invalid or has expired');
  }
}

module.exports = { signToken, verifyToken };
