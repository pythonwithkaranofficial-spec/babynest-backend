const AIService = require('../services/aiService');

const chatStream = async (req, res) => {
  const { sessionId, message, category, contextMap } = req.body;
  if (!message || !sessionId) {
    return res.status(400).json({ success: false, message: 'Message and sessionId are required' });
  }

  // Set response headers for HTTP chunked stream transfer
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Transfer-Encoding', 'chunked');

  try {
    const userId = req.user.userId;
    const stream = AIService.streamChatResponse(userId, sessionId, message, category || 'general', contextMap || {});

    for await (const chunk of stream) {
      // Stream each response token directly back to Flutter
      res.write(chunk);
    }
    res.end();
  } catch (err) {
    res.write('Error: Generation failed. ' + err.message);
    res.end();
  }
};

module.exports = {
  chatStream,
};
