/**
 * Backend verification script simulating mock HTTP controllers operations.
 */
const assert = require('assert');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');
const PromptBuilder = require('../src/services/promptBuilder');
const SafetyService = require('../src/services/safetyService');

async function testAuthValidation() {
  console.log('🧪 Testing password hashing and JWT issuance...');
  
  const rawPassword = 'secure_password_123';
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(rawPassword, salt);
  
  assert.ok(await bcrypt.compare(rawPassword, hash));
  console.log('✅ Password bcrypt compare passed.');

  const tokenPayload = { userId: '12345', email: 'test@example.com' };
  const secret = 'test_secret';
  const token = jwt.sign(tokenPayload, secret, { expiresIn: '15m' });
  
  const decoded = jwt.verify(token, secret);
  assert.strictEqual(decoded.userId, '12345');
  console.log('✅ JWT sign/verify passed.');
}

function testPromptBuilder() {
  console.log('🧪 Testing PromptBuilder context compilation...');
  const context = {
    user: { journey: 'pregnant', role: 'mother', aiTone: 'Clinical' },
    pregnancy: { gestationalWeek: 12 }
  };
  const prompt = PromptBuilder.build('symptom', 'nausea advice', context);
  assert.ok(prompt.systemPrompt.includes('Clinical'));
  assert.ok(prompt.userPrompt.includes('Gestational Week: 12'));
  console.log('✅ PromptBuilder compilation passed.');
}

function testSafetyService() {
  console.log('🧪 Testing SafetyService input checks and output disclaimers...');
  const badInput = 'I have blurred vision and a severe headache';
  const evaluation = SafetyService.evaluateInput(badInput);
  assert.ok(evaluation.isEmergencyTriggered);
  assert.strictEqual(evaluation.matchedKeyword, 'blurred vision');

  const normalResponse = 'Eat small meals for morning sickness.';
  const validated = SafetyService.validateResponse(normalResponse, 'symptom');
  assert.ok(validated.includes('Educational Disclaimer'));
  console.log('✅ SafetyService evaluations passed.');
}

const { checkHealth } = require('../src/controllers/healthController');

async function testHealthController() {
  console.log('🧪 Testing HealthController states...');
  const mockRes = {
    statusCode: 200,
    jsonData: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.jsonData = data;
      return this;
    }
  };
  await checkHealth({}, mockRes);
  assert.ok(mockRes.jsonData.success);
  assert.ok(mockRes.jsonData.data.status);
  console.log('✅ HealthController diagnostics passed.');
}

async function run() {
  console.log('🚀 Running BabyNest Backend Unit Verification Suite...');
  try {
    await testAuthValidation();
    testPromptBuilder();
    testSafetyService();
    await testHealthController();
    console.log('🎉 All backend unit verifications completed successfully.');
  } catch (err) {
    console.error('❌ Verification failed: ', err);
    process.exit(1);
  }
}

run();
