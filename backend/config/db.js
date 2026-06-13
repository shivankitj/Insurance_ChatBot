const mongoose = require('mongoose');

/**
 * Connects to MongoDB with retry logic.
 * Uses MONGO_URI from environment or defaults to local instance.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/insureai';
  const maxRetries = 5;
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`✅ MongoDB connected: ${mongoose.connection.host}`);
      return;
    } catch (err) {
      attempt++;
      console.error(`❌ MongoDB connection attempt ${attempt}/${maxRetries} failed: ${err.message}`);
      if (attempt === maxRetries) {
        console.error('⚠️  MongoDB connection failed after all retries. Server will continue without DB.');
        console.error('   Submit functionality will be unavailable until MongoDB is connected.');
        return;
      }
      // Exponential backoff: 1s, 2s, 4s, 8s, 16s
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
    }
  }
}

/**
 * Returns the current MongoDB connection state.
 * 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
 */
function getDBStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
    99: 'uninitialized'
  };
  const state = mongoose.connection.readyState;
  return {
    status: states[state] || 'unknown',
    readyState: state,
    host: mongoose.connection.host || null,
    name: mongoose.connection.name || null
  };
}

module.exports = { connectDB, getDBStatus };
