const express = require('express');
const mongoose = require('mongoose');
const Application = require('../models/Application');
const { getMissingRequired, getProgress, syncFilledFields } = require('../services/stateMachine');
const { generateSubmitAssist } = require('../services/gemini');

const router = express.Router();

/**
 * POST /api/submit
 * Validates and persists the insurance application to MongoDB.
 *
 * Request body: { sessionId: string, filledFields: object }
 *
 * Responses:
 *   200 — Success: { applicationId, submittedAt }
 *   422 — Missing required fields: { message, missingFields }
 *   503 — MongoDB unavailable
 */
router.post('/', async (req, res) => {
  try {
    const { sessionId, filledFields } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: 'Missing "sessionId" field.' });
    }

    // Sync client state into session
    syncFilledFields(sessionId, filledFields || {});

    // Check for missing required fields
    const missingFields = getMissingRequired(sessionId, filledFields || {});

    if (missingFields.length > 0) {
      // Call Gemini to generate a helpful guidance message
      const message = await generateSubmitAssist(missingFields);

      return res.status(422).json({
        message,
        missingFields: missingFields.map(f => ({
          id: f.id,
          label: f.label,
          section: f.section
        }))
      });
    }

    // Verify MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: 'Database is not available. Please try again later.',
        message: '⚠️ The database is currently unavailable. Your data is safe in the form — please try submitting again in a moment.'
      });
    }

    // Build progress stats
    const progress = getProgress(sessionId, filledFields || {});

    // Persist to MongoDB
    const submittedAt = new Date();
    const application = await Application.findOneAndUpdate(
      { sessionId },
      {
        sessionId,
        filledFields: filledFields || {},
        progress,
        status: 'submitted',
        submittedAt
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    console.log(`✅ Application submitted: ${application._id} (session: ${sessionId})`);

    res.json({
      success: true,
      applicationId: application._id.toString(),
      submittedAt: submittedAt.toISOString(),
      progress
    });
  } catch (err) {
    console.error('POST /api/submit error:', err);
    res.status(500).json({ error: 'Failed to submit the application. Please try again.' });
  }
});

module.exports = router;
