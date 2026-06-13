const express = require('express');
const { processMessage } = require('../services/stateMachine');
const { handleQuestion } = require('../services/gemini');

const router = express.Router();

/**
 * POST /api/chat
 * Processes a user message through the state machine.
 *
 * Request body: { message: string, sessionId: string, filledFields: object }
 * Response:     { message: string, extractedFields: object }
 *
 * Only calls Gemini if the user is asking a question (detected by the state machine).
 */
router.post('/', async (req, res) => {
  try {
    const { message, sessionId, filledFields } = req.body;

    // Validate required fields
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid "message" field.' });
    }
    if (!sessionId || typeof sessionId !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid "sessionId" field.' });
    }

    // Process through deterministic state machine
    const result = processMessage(sessionId, message.trim(), filledFields || {});

    // If the state machine flagged this as needing AI, call Gemini
    if (result.needsAI && result.aiContext) {
      const aiResponse = await handleQuestion(result.aiContext);
      result.message = aiResponse;
    }

    // Return in the format the frontend expects
    res.json({
      message: result.message,
      extractedFields: result.extractedFields || {}
    });
  } catch (err) {
    console.error('POST /api/chat error:', err);
    res.status(500).json({ error: 'Internal server error processing your message.' });
  }
});

module.exports = router;
