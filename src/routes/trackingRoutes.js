const express = require('express');
const authenticateToken = require('../middleware/auth');
const { syncLogs, getLogs } = require('../controllers/trackingController');

const router = express.Router();

router.use(authenticateToken);

/**
 * @swagger
 * /api/v1/tracking/sync:
 *   post:
 *     summary: Batch sync tracking logs
 */
router.post('/sync', syncLogs);

/**
 * @swagger
 * /api/v1/tracking:
 *   get:
 *     summary: Get all user tracking logs
 */
router.get('/', getLogs);

module.exports = router;
