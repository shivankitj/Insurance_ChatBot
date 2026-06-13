const express = require('express');
const { getDBStatus } = require('../config/db');
const { getActiveSessionCount } = require('../services/stateMachine');

const router = express.Router();

/**
 * GET /api/health
 * Returns service status, DB connection info, uptime, and session count.
 * No Gemini tokens used.
 */
router.get('/', (req, res) => {
  const db = getDBStatus();

  res.json({
    status: 'ok',
    service: 'InsureAI Backend',
    version: '1.0.0',
    uptime: `${Math.floor(process.uptime())}s`,
    timestamp: new Date().toISOString(),
    database: db,
    activeSessions: getActiveSessionCount(),
    geminiConfigured: !!(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here')
  });
});

module.exports = router;
