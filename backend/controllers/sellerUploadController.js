const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const config = require('../config/env');
const { badRequest, unsupportedMedia } = require('../utils/errors');

const ALLOWED = {
  'image/jpeg': { ext: 'jpg', test: (buffer) => buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff },
  'image/png': {
    ext: 'png',
    test: (buffer) => buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  },
  'image/webp': {
    ext: 'webp',
    test: (buffer) => buffer.length > 12
      && buffer.subarray(0, 4).toString('ascii') === 'RIFF'
      && buffer.subarray(8, 12).toString('ascii') === 'WEBP',
  },
};

async function uploadImage(req, res) {
  const contentType = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  const type = ALLOWED[contentType];
  if (!type) throw unsupportedMedia('Upload a JPEG, PNG or WebP image');

  if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
    throw badRequest('Choose an image file to upload');
  }
  if (req.body.length > config.maxUploadBytes) {
    throw badRequest(`Images must be smaller than ${Math.round(config.maxUploadBytes / (1024 * 1024))} MB`);
  }
  if (!type.test(req.body)) {
    throw unsupportedMedia('The file content does not match a supported image format');
  }

  const filename = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}.${type.ext}`;
  await fs.mkdir(config.uploadDir, { recursive: true });
  await fs.writeFile(path.join(config.uploadDir, filename), req.body, { flag: 'wx' });

  return res.status(201).json({
    success: true,
    url: `/uploads/${filename}`,
    filename,
    size: req.body.length,
    contentType,
  });
}

module.exports = { uploadImage, ALLOWED };
