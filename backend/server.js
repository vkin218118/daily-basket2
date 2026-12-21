
const config = require('./config/env');
const { connectDB, getDB, closeDB } = require('./config/db');
const { ensureIndexes } = require('./models/indexes');
const { createApp } = require('./app');

async function startServer() {
  try {
    // Connect to MongoDB Atlas
    await connectDB(config.mongoUri);

    // Create database indexes
    await ensureIndexes(getDB());

    console.log('MongoDB Atlas connected successfully');

  } catch (error) {
    console.error('MongoDB Atlas connection failed:', error.message);
    console.error('API will start with database status "disconnected".');
    if (error.code === 'ECONNREFUSED' && /querySrv/i.test(error.message)) {
      console.error(
        'The DNS resolver refused the Atlas SRV lookup. Check this computer or network DNS settings.'
      );
    } else {
      console.error('Please check MONGO_URI and Atlas Network Access.');
    }
  }

  const app = createApp();

  const server = app.listen(config.port, () => {
    console.log(`Server running at http://localhost:${config.port}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${config.port} is already in use.`);
    } else {
      console.error('Server failed to start:', error.message);
    }

    process.exit(1);
  });

  let shuttingDown = false;

  const shutdown = (signal) => {
    if (shuttingDown) return;

    shuttingDown = true;

    console.log(`${signal} received. Closing server...`);

    server.close(async () => {
      try {
        await closeDB();
        console.log('MongoDB connection closed');
      } catch (error) {
        console.error('Error closing MongoDB:', error.message);
      }

      process.exit(0);
    });

    setTimeout(() => {
      console.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };
