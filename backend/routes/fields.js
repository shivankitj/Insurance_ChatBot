const express = require('express');
const { schema } = require('../fields');

const router = express.Router();

/**
 * GET /api/fields
 * Returns the full 53-field schema for the frontend.
 * No Gemini tokens used.
 */
router.get('/', (req, res) => {
  res.json(schema);
});

module.exports = router;
