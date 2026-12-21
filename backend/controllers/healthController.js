const { pingDatabase } = require('../config/db');

async function health(req, res) {
  const connected = await pingDatabase();
  return res.status(200).json({
    success: true,
    status: 'ok',
    message: 'Daily Basket backend is running',
    database: connected ? 'connected' : 'disconnected',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
}

module.exports = { health };
