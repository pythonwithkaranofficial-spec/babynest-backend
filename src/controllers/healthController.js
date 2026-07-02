const mongoose = require('mongoose');
const { successResponse } = require('../utils/apiResponse');

const checkHealth = async (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  const apiKey = process.env.GEMINI_API_KEY || 'mock';
  const aiStatus = (apiKey && apiKey !== 'mock_gemini_api_key_placeholder') ? 'operational' : 'simulated';

  const isHealthy = dbStatus === 'connected';

  return successResponse(res, {
    status: isHealthy ? 'healthy' : 'degraded',
    database: dbStatus,
    ai: aiStatus,
  }, isHealthy ? 'System is fully operational' : 'System is experiencing issues');
};

module.exports = {
  checkHealth,
};
