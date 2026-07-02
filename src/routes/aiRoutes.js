const express = require('express');
const authenticateToken = require('../middleware/auth');
const { chatStream } = require('../controllers/aiController');

const router = express.Router();

router.use(authenticateToken);

/**
 * @swagger
 * /api/v1/ai/chat:
 *   post:
 *     summary: Request streaming parenting context prompt
 */
router.post('/chat', chatStream);

module.exports = router;
