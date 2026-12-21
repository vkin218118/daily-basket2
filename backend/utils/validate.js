const { ObjectId } = require('mongodb');
const { badRequest } = require('./errors');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[6-9]\d{9}$/;

function assert(condition, message, details) {
  if (!condition) throw badRequest(message, details);
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Reject MongoDB operators and dotted keys anywhere in a client payload.
 * This blocks NoSQL operator injection such as { $gt: '' }.
 */
function assertSafePayload(value, path = 'body') {
  if (value === null || value === undefined) return;
  if (Array.isArray(value)) {
    value.forEach((entry, index) => assertSafePayload(entry, `${path}[${index}]`));
    return;
  }
  if (typeof value !== 'object') return;

  for (const key of Object.keys(value)) {
    if (key.startsWith('$') || key.includes('.')) {
      throw badRequest(`Unsafe field "${path}.${key}" is not allowed`);
    }
    assertSafePayload(value[key], `${path}.${key}`);
  }
}

function string(value, field, { min = 0, max = 500, required = false } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) throw badRequest(`${field} is required`);
    return undefined;
  }
  assert(typeof value === 'string', `${field} must be a string`);
  const trimmed = value.trim();
  if (required && !trimmed) throw badRequest(`${field} is required`);
  if (trimmed.length < min) throw badRequest(`${field} must be at least ${min} characters`);
  if (trimmed.length > max) throw badRequest(`${field} must be at most ${max} characters`);
  return trimmed;
}

function email(value, { required = false } = {}) {
  const normalized = string(value, 'email', { max: 254, required });
  if (normalized === undefined) return undefined;
  const lower = normalized.toLowerCase();
  assert(EMAIL_RE.test(lower), 'Enter a valid email address');
  return lower;
}

function phone(value, { required = false } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) throw badRequest('phone is required');
    return undefined;
  }
  const digits = String(value).replace(/[\s-]/g, '').replace(/^(\+91|91(?=\d{10}$))/, '');
  assert(PHONE_RE.test(digits), 'Enter a valid 10-digit Indian mobile number');
  return digits;
}

function password(value, { required = true } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) throw badRequest('password is required');
    return undefined;
  }
  assert(typeof value === 'string', 'password must be a string');
  assert(value.length >= 8, 'password must be at least 8 characters');
  assert(value.length <= 128, 'password must be at most 128 characters');
  assert(/[A-Za-z]/.test(value) && /\d/.test(value), 'password must contain at least one letter and one number');
  return value;
}

function integer(value, field, { min = 0, max = Number.MAX_SAFE_INTEGER, required = false } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) throw badRequest(`${field} is required`);
    return undefined;
  }
  const number = Number(value);
  assert(Number.isInteger(number), `${field} must be a whole number`);
  assert(number >= min && number <= max, `${field} must be between ${min} and ${max}`);
  return number;
}

function money(value, field, { required = false, min = 0 } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) throw badRequest(`${field} is required`);
    return undefined;
  }
  const number = Number(value);
  assert(Number.isFinite(number), `${field} must be a number`);
  assert(number >= min, `${field} must be at least ${min}`);
  return Math.round(number * 100) / 100;
}

function boolean(value, field) {
  if (value === undefined || value === null || value === '') return undefined;
  if (value === true || value === 'true') return true;
  if (value === false || value === 'false') return false;
  throw badRequest(`${field} must be true or false`);
}

function oneOf(value, field, allowed, { required = false } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) throw badRequest(`${field} is required`);
    return undefined;
  }
  assert(allowed.includes(value), `${field} must be one of: ${allowed.join(', ')}`);
  return value;
}

function objectId(value, field = 'id') {
  assert(typeof value === 'string' && ObjectId.isValid(value), `${field} is not a valid id`);
  return new ObjectId(value);
}

function maybeObjectId(value) {
  return typeof value === 'string' && /^[a-f0-9]{24}$/i.test(value) ? new ObjectId(value) : null;
}

function pagination(query) {
  const page = integer(query.page ?? 1, 'page', { min: 1, max: 100000 }) || 1;
  const limit = integer(query.limit ?? 20, 'limit', { min: 1, max: 100 }) || 20;
  return { page, limit, skip: (page - 1) * limit };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

module.exports = {
  assert,
  assertSafePayload,
  isPlainObject,
  string,
  email,
  phone,
  password,
  integer,
  money,
  boolean,
  oneOf,
  objectId,
  maybeObjectId,
  pagination,
  escapeRegex,
  slugify,
};
