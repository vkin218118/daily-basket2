
const path = require('path');
const crypto = require('crypto');

require('dotenv').config({
  path: path.join(__dirname, '..', '.env'),
  quiet: true,
});

const nodeEnv = process.env.NODE_ENV || 'development';

const parseOrigins = (value) =>
  String(value || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

let jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  if (nodeEnv === 'production') {
    throw new Error('JWT_SECRET is required in production');
  }

  jwtSecret = crypto.randomBytes(48).toString('hex');

  console.warn(
    '[config] Using temporary development JWT_SECRET.'
  );
}

const config = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  isTest: nodeEnv === 'test',

  port: Number.parseInt(process.env.PORT, 10) || 3000,

  // MongoDB Atlas connection
  mongoUri: process.env.MONGO_URI,

  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  corsOrigins: parseOrigins(
    process.env.CORS_ORIGIN ||
      'http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174,http://localhost:4173'
  ),

  uploadDir:
    process.env.UPLOAD_DIR ||
    path.join(__dirname, '..', 'uploads'),

  maxUploadBytes:
    Number.parseInt(process.env.MAX_UPLOAD_BYTES, 10) ||
    3 * 1024 * 1024,
};

module.exports = config;
