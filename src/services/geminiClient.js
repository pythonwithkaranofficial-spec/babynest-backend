const { GoogleGenAI } = require('@google/genai');
const logger = require('../utils/logger');

// Initialize Gemini Client
let ai = null;
const apiKey = process.env.GEMINI_API_KEY || 'mock';

if (
  apiKey &&
  apiKey !== 'mock_gemini_api_key_placeholder' &&
  apiKey !== 'mock'
) {
  try {
    ai = new GoogleGenAI({
      apiKey,
    });

    logger.info('🤖 Google Gemini 2.5 Flash client initialized.');
  } catch (err) {
    logger.error(
      'Failed to initialize Google Gemini client, falling back to simulator: ' +
        err.message
    );
  }
}

class GeminiClient {
  static async *generateStream(systemInstruction, userPrompt) {
    if (ai) {
      try {
        const response = await ai.models.generateContentStream({
          model: 'gemini-2.5-flash',
          contents: userPrompt,
          config: {
            systemInstruction,
            temperature: 0.3,
            maxOutputTokens: 2048,
          },
        });

        for await (const chunk of response) {
          if (chunk.text) {
            yield chunk.text;
          }
        }

        return;
      } catch (err) {
        logger.error(
          'Gemini API call failed, running fallback simulation: ' +
            err.message
        );
      }
    }

    // -------------------------------
    // Fallback Streaming Simulation
    // -------------------------------

    const simulatedResponse =
      `[SIMULATED GEMINI RESPONSE]\n\n` +
      `Thank you for reaching out.\n\n` +
      `Based on your information:\n\n` +
      `• Stay hydrated.\n` +
      `• Continue regular health tracking.\n` +
      `• Follow your healthcare provider's advice.\n\n` +
      `Suggested Follow-up Questions:\n` +
      `• Can you provide a daily care routine?\n` +
      `• What warning signs should I watch for?`;

    const words = simulatedResponse.split(' ');
    let currentText = '';

    for (const word of words) {
      await new Promise((resolve) => setTimeout(resolve, 40));

      currentText += (currentText ? ' ' : '') + word;

      yield currentText;
    }
  }
}

module.exports = GeminiClient;