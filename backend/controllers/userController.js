const crypto = require('crypto');
const userModel = require('../models/user');
const { serializeUser } = require('../utils/serializers');
const { badRequest, conflict, notFound } = require('../utils/errors');
const { string, email, phone, boolean } = require('../utils/validate');

async function getProfile(req, res) {
  return res.status(200).json({ success: true, user: serializeUser(req.user) });
}

async function updateProfile(req, res) {
  const updates = {};

  if (req.body.name !== undefined) {
    updates.name = string(req.body.name, 'name', { min: 2, max: 80, required: true });
  }
  if (req.body.email !== undefined) {
    const nextEmail = email(req.body.email, { required: true });
    if (nextEmail !== req.user.email) {
      const existing = await userModel.findByEmail(nextEmail);
      if (existing && String(existing._id) !== String(req.user._id)) {
        throw conflict('That email is already in use');
      }
    }
    updates.email = nextEmail;
  }
  if (req.body.dob !== undefined) {
    const dob = string(req.body.dob, 'dob', { max: 10 });
    if (dob && !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      throw badRequest('dob must use the format YYYY-MM-DD');
    }
    updates.dob = dob || '';
  }
  if (req.body.gender !== undefined) {
    updates.gender = string(req.body.gender, 'gender', { max: 30 }) || '';
  }

  if (Object.keys(updates).length === 0) {
    throw badRequest('No supported profile fields were provided');
  }

  const updated = await userModel.updateUser(req.user._id, updates);
  return res.status(200).json({ success: true, user: serializeUser(updated) });
}

function readAddress(body) {
  return {
    label: string(body.label, 'label', { max: 40 }) || 'Home',
    recipient: string(body.recipient, 'recipient', { min: 2, max: 80, required: true }),
    phone: phone(body.phone, { required: true }),
    line1: string(body.line1, 'line1', { min: 3, max: 200, required: true }),
    line2: string(body.line2, 'line2', { max: 200 }) || '',
    city: string(body.city, 'city', { min: 2, max: 80, required: true }),
    state: string(body.state, 'state', { min: 2, max: 80, required: true }),
    pincode: string(body.pincode, 'pincode', { max: 6, required: true }),
    isDefault: boolean(body.isDefault, 'isDefault') || false,
  };
}

async function listAddresses(req, res) {
  return res.status(200).json({ success: true, addresses: req.user.addresses || [] });
}

async function addAddress(req, res) {
  const address = readAddress(req.body);
  if (!/^\d{6}$/.test(address.pincode)) throw badRequest('pincode must be 6 digits');

  const addresses = [...(req.user.addresses || [])];
  const shouldBeDefault = address.isDefault || addresses.length === 0;
  const next = addresses.map((entry) => ({ ...entry, isDefault: shouldBeDefault ? false : entry.isDefault }));

  const created = { ...address, id: crypto.randomUUID(), isDefault: shouldBeDefault };
  next.push(created);

  const updated = await userModel.updateUser(req.user._id, { addresses: next });
  return res.status(201).json({ success: true, address: created, user: serializeUser(updated) });
}

async function updateAddress(req, res) {
  const addresses = [...(req.user.addresses || [])];
  const index = addresses.findIndex((entry) => entry.id === req.params.addressId);
  if (index === -1) throw notFound('Address not found');

  const current = addresses[index];
  const values = readAddress({ ...current, ...req.body });
  if (!/^\d{6}$/.test(values.pincode)) throw badRequest('pincode must be 6 digits');

  let next = addresses.map((entry, position) =>
    position === index ? { ...current, ...values } : entry,
  );

  if (values.isDefault) {
    next = next.map((entry) => ({ ...entry, isDefault: entry.id === current.id }));
  }

  const updated = await userModel.updateUser(req.user._id, { addresses: next });
  return res.status(200).json({ success: true, user: serializeUser(updated) });
}

async function deleteAddress(req, res) {
  const addresses = [...(req.user.addresses || [])];
  const target = addresses.find((entry) => entry.id === req.params.addressId);
  if (!target) throw notFound('Address not found');

  let next = addresses.filter((entry) => entry.id !== target.id);
  if (target.isDefault && next.length) {
    next = next.map((entry, index) => ({ ...entry, isDefault: index === 0 }));
  }

  const updated = await userModel.updateUser(req.user._id, { addresses: next });
  return res.status(200).json({ success: true, user: serializeUser(updated) });
}

module.exports = { getProfile, updateProfile, listAddresses, addAddress, updateAddress, deleteAddress };
