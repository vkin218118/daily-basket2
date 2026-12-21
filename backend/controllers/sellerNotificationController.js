const notificationModel = require('../models/notification');
const userModel = require('../models/user');
const { serializeNotification, serializeUser } = require('../utils/serializers');
const { badRequest, notFound } = require('../utils/errors');
const { boolean, money, oneOf, integer } = require('../utils/validate');

const SOUNDS = ['chime', 'bell', 'pop', 'alert'];

async function list(req, res) {
  const limit = integer(req.query.limit ?? 20, 'limit', { min: 1, max: 50 }) || 20;
  const result = await notificationModel.listForUser(req.user._id, { limit });
  return res.status(200).json({ success: true, ...result });
}

async function unreadCount(req, res) {
  const count = await notificationModel.unreadCount(req.user._id);
  return res.status(200).json({ success: true, unreadCount: count });
}

async function markRead(req, res) {
  const updated = await notificationModel.markRead(req.user._id, req.params.notificationId);
  if (!updated) throw notFound('Notification not found');
  return res.status(200).json({ success: true, notification: serializeNotification(updated) });
}

async function markAllRead(req, res) {
  const result = await notificationModel.markAllRead(req.user._id);
  return res.status(200).json({ success: true, updated: result.modifiedCount });
}

async function getPreferences(req, res) {
  const preferences = {
    soundEnabled: true,
    sound: 'chime',
    volume: 0.7,
    browserNotifications: true,
    ...(req.user.notificationPreferences || {}),
  };
  return res.status(200).json({ success: true, preferences });
}

async function updatePreferences(req, res) {
  const current = {
    soundEnabled: true,
    sound: 'chime',
    volume: 0.7,
    browserNotifications: true,
    ...(req.user.notificationPreferences || {}),
  };
  const next = { ...current };

  if (req.body.soundEnabled !== undefined) next.soundEnabled = boolean(req.body.soundEnabled, 'soundEnabled');
  if (req.body.browserNotifications !== undefined) {
    next.browserNotifications = boolean(req.body.browserNotifications, 'browserNotifications');
  }
  if (req.body.sound !== undefined) next.sound = oneOf(req.body.sound, 'sound', SOUNDS, { required: true });
  if (req.body.volume !== undefined) {
    const volume = money(req.body.volume, 'volume', { required: true, min: 0 });
    if (volume > 1) throw badRequest('volume must be between 0 and 1');
    next.volume = volume;
  }

  const updated = await userModel.updateNotificationPreferences(req.user._id, next);
  return res.status(200).json({
    success: true,
    preferences: updated.notificationPreferences,
    user: serializeUser(updated),
  });
}

module.exports = {
  list,
  unreadCount,
  markRead,
  markAllRead,
  getPreferences,
  updatePreferences,
  SOUNDS,
};
