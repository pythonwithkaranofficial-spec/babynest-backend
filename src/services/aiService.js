const PromptBuilder = require('./promptBuilder');
const SafetyService = require('./safetyService');
const GeminiClient = require('./geminiClient');
const AIChat = require('../models/AIChat');

class AIService {
  static async *streamChatResponse(userId, sessionId, message, category, contextMap) {
    // 1. Evaluate input safety
    const safetyCheck = SafetyService.evaluateInput(message);
    
    // 2. Compile prompt templates
    const built = PromptBuilder.build(category, message, contextMap);

    // 3. Request stream from GeminiClient
    const stream = GeminiClient.generateStream(built.systemPrompt, built.userPrompt);
    
    let completeResponseText = '';

    for await (const chunk of stream) {
      completeResponseText = chunk;
      yield chunk;
    }

    // 4. Validate output safety disclaimer
    const validatedText = SafetyService.validateResponse(completeResponseText, category);

    // 5. Persist Chat to MongoDB
    try {
      let session = await AIChat.findOne({ _id: sessionId, userId });
      if (session) {
        session.messages.push({ sender: 'user', text: message, category });
        session.messages.push({ sender: 'assistant', text: validatedText, category });
        session.updatedAt = new Date();
        await session.save();
      }
    } catch (err) {
      // Non-blocking log save errors
    }
  }
}

module.exports = AIService;
