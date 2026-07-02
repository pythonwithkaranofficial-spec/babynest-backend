const express = require('express');
const { checkHealth } = require('../controllers/healthController');

const router = express.Router();

/**
 * @swagger
 * /api/v1/health:
 *   get:
 *     summary: Verify service health parameters
 */
router.get('/', checkHealth);

module.exports = router;
