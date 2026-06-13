const express = require('express');
const upload = require('../middleware/upload');
const { extractFromDocument } = require('../services/gemini');
const { applyExtractedData, syncFilledFields } = require('../services/stateMachine');

const router = express.Router();

/**
 * POST /api/upload
 * Handles file upload for AI document extraction.
 *
 * Multipart form data: file (image/PDF) + sessionId
 * Response: { message: string, extractedFields: object }
 *
 * Always uses Gemini Vision API.
 */
router.post('/', upload.single('file'), async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: 'Missing "sessionId" field.' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded. Please attach a PDF or image.' });
    }

    const { buffer, mimetype, originalname, size } = req.file;

    console.log(`📄 File received: ${originalname} (${(size / 1024).toFixed(1)} KB, ${mimetype})`);

    // Extract data from document using Gemini Vision
    const { extractedFields, message } = await extractFromDocument(buffer, mimetype);

    // Apply extracted fields into the session state
    if (Object.keys(extractedFields).length > 0) {
      const clientFields = req.body.filledFields ? JSON.parse(req.body.filledFields) : {};
      applyExtractedData(sessionId, extractedFields, clientFields);
    }

    res.json({
      message,
      extractedFields
    });
  } catch (err) {
    // Handle Multer-specific errors
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'File too large. Maximum size is 20MB.' });
    }
    if (err.message?.includes('Unsupported file type')) {
      return res.status(415).json({ error: err.message });
    }

    console.error('POST /api/upload error:', err);
    res.status(500).json({ error: 'Failed to process the uploaded file.' });
  }
});

module.exports = router;
