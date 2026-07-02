const emergencyKeywords = [
  'blurred vision',
  'severe headache',
  'heavy bleeding',
  'difficulty breathing',
  'chest pain',
  'high fever',
  'sudden swelling',
  'decreased fetal movement',
  'no kicks',
];

const medicalDisclaimer =
  '\n\n**Educational Disclaimer:** This information is for educational purposes only and does not replace professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare professional for diagnosis or treatment decisions.';

class SafetyService {
  static evaluateInput(text) {
    const normalized = text.toLowerCase();
    for (const keyword of emergencyKeywords) {
      if (normalized.includes(keyword)) {
        return {
          isEmergencyTriggered: true,
          matchedKeyword: keyword,
          safetyAdvisory: `The symptom "${keyword}" may require urgent clinical evaluation. Please contact emergency medical services or consult your doctor immediately.`,
        };
      }
    }
    return { isEmergencyTriggered: false };
  }

  static validateResponse(response, category) {
    let validated = response;

    validated = validated.replace(/diagnose you with/g, 'suggest checking with a doctor for');
    validated = validated.replace(/definitely has/g, 'may show signs of');

    if ((category === 'symptom' || category === 'medicine' || category === 'nutrition') &&
        !validated.includes('Disclaimer')) {
      validated += medicalDisclaimer;
    }

    return validated;
  }
}

module.exports = SafetyService;
