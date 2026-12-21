const { AppError } = require('../utils/errors');

function notFound(req, res, next) {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ success: false, message: 'Endpoint not found' });
  }
  return next();
}

// eslint-disable-next-line no-unused-vars
function errorHandler(error, req, res, next) {
  if (error instanceof AppError) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
      ...(error.details ? { details: error.details } : {}),
    });
  }

  if (error?.type === 'entity.parse.failed' || error instanceof SyntaxError) {
    return res.status(400).json({ success: false, message: 'Malformed JSON body' });
  }

  if (error?.type === 'entity.too.large') {
    return res.status(413).json({ success: false, message: 'Request body is too large' });
  }

  if (error?.code === 11000) {
    const field = Object.keys(error.keyPattern || {}).join(', ') || 'value';
    return res.status(409).json({ success: false, message: `That ${field} is already in use` });
  }

  if (error?.name === 'BSONError' || error?.name === 'BSONTypeError') {
    return res.status(400).json({ success: false, message: 'Invalid identifier or value' });
  }

  console.error('[error]', error);
  return res.status(500).json({ success: false, message: 'Something went wrong on the server' });
}

module.exports = { notFound, errorHandler };
