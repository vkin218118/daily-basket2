class AppError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.details = details;
    this.isOperational = true;
  }
}

const badRequest = (message = 'Invalid request', details) => new AppError(400, message, details);
const unauthorized = (message = 'Authentication required') => new AppError(401, message);
const forbidden = (message = 'You do not have permission to do that') => new AppError(403, message);
const notFound = (message = 'Resource not found') => new AppError(404, message);
const conflict = (message = 'Resource already exists') => new AppError(409, message);
const unprocessable = (message = 'Validation failed', details) => new AppError(422, message, details);
const unsupportedMedia = (message = 'Unsupported file type') => new AppError(415, message);

module.exports = {
  AppError,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict,
  unprocessable,
  unsupportedMedia,
};
