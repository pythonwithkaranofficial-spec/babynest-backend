const { GoogleGenAI } = require('@google/generative-ai');
const logger = require('../utils/logger');

// Initialize Gemini Client
let geminiModel = null;
const apiKey = process.env.GEMINI_API_KEY || 'mock';

if (apiKey && apiKey !== 'mock_gemini_api_key_placeholder' && apiKey !== 'mock') {
  try {
    const ai = new GoogleGenAI({ apiKey });
    geminiModel = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
    logger.i('🤖 Google Gemini GenerativeModel client initialized.');
  } catch (err) {
    logger.error('Failed to initialize Google Gemini client, falling back to simulator: ' + err.message);
  }
}

class GeminiClient {
  static async *generateStream(systemInstruction, userPrompt) {
    if (geminiModel) {
      try {
        const result = await geminiModel.generateContentStream({
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            systemInstruction,
            maxOutputTokens: 800,
          },
        });

        for await (const chunk of result.stream) {
          yield chunk.text();
        }
        return;
      } catch (err) {
        logger.error('Gemini API call failed, running fallback simulation: ' + err.message);
      }
    }

    // Fallback streaming simulation
    const simulatedResponse = `[SIMULATED GEMINI RESPONSE]\nThank you for reaching out. Based on the system instruction ("${systemInstruction.substring(0, 50)}..."), here is the clinical educational guidance:\n` +
        `- Keep hydration levels steady.\n` +
        `- Log metrics regularly to see insight correlations.\n` +
        `- Consult your physician for any diagnosis.\n\n` +
        `**Suggested Follow-up Questions:**\n` +
        `- Can you list the recommended daily schedules?`;
    
    const chunks = simulatedResponse.split(' ');
    let text = '';
    for (let i = 0; i < chunks.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 40));
      text += (i === 0 ? '' : ' ') + chunks[i];
      yield text;
    }
  }
}

module.exports = GeminiClient;
