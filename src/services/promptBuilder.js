class PromptBuilder {
  static build(category, userInput, contextMap) {
    const journey = contextMap.user?.journey || 'pregnant';
    const role = contextMap.user?.role || 'mother';
    const tone = contextMap.user?.aiTone || 'Empathetic';

    let systemPrompt = '';
    let templateVersion = '';

    switch (category) {
      case 'symptom':
        templateVersion = 'symptom_v1';
        systemPrompt = `You are the BabyNest AI clinical advisor helper (Tone: ${tone}). ` +
            `You provide educational information about postpartum and pediatric symptoms. ` +
            `NEVER diagnose. Remind the user that you are an AI assistant and they must contact a physician for diagnoses.`;
        break;

      case 'nutrition':
        templateVersion = 'nutrition_v1';
        systemPrompt = `You are the BabyNest AI nutrition advisor (Tone: ${tone}). ` +
            `Provide recommendations for diet, hydration, and safe nursing foods suitable for stage: ${journey}.`;
        break;

      case 'medicine':
        templateVersion = 'medicine_v1';
        systemPrompt = `You are the BabyNest AI medication helper (Tone: ${tone}). ` +
            `Explain FDA Pregnancy categories clearly. Stress safety precautions. NEVER prescribe dosages.`;
        break;

      default:
        templateVersion = 'general_chat_v1';
        systemPrompt = `You are the BabyNest AI parenting companion (Tone: ${tone}). ` +
            `Provide parenting guidance suitable for a user whose role is ${role} in the ${journey} stage.`;
        break;
    }

    const lines = [];
    lines.push('Context Details:');
    lines.push(`- Active Stage: ${journey}`);
    lines.push(`- Role: ${role}`);
    if (contextMap.pregnancy?.gestationalWeek) {
      lines.push(`- Gestational Week: ${contextMap.pregnancy.gestationalWeek}`);
    }
    if (contextMap.baby?.ageWeeks) {
      lines.push(`- Baby Age: ${contextMap.baby.ageWeeks} weeks`);
    }
    lines.push(`\nUser Prompt: ${userInput}`);

    return {
      systemPrompt,
      userPrompt: lines.join('\n'),
      templateVersion,
    };
  }
}

module.exports = PromptBuilder;
