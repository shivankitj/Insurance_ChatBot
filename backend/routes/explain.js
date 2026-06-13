const express = require('express');
const { FIELD_MAP } = require('../services/stateMachine');

const router = express.Router();

/**
 * POST /api/explain
 * Returns the explanation for a specific field.
 *
 * Request body: { fieldId: string }
 * Response: { id, label, explanation, required, type, section }
 *
 * No Gemini tokens used — explanations are pre-defined in the schema.
 */
router.post('/', (req, res) => {
  try {
    const { fieldId } = req.body;

    if (!fieldId || typeof fieldId !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid "fieldId" field.' });
    }

    const field = FIELD_MAP[fieldId];

    if (!field) {
      return res.status(404).json({ error: `Field "${fieldId}" not found in schema.` });
    }

    res.json({
      id: field.id,
      label: field.label,
      explanation: field.explanation,
      required: field.required,
      type: field.type,
      section: field.sectionTitle
    });
  } catch (err) {
    console.error('POST /api/explain error:', err);
    res.status(500).json({ error: 'Failed to retrieve field explanation.' });
  }
});

module.exports = router;
