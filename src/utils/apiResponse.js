const ErrorCodes = {
  AUTH_INVALID_CREDENTIALS: 'AUTH_001',
  AUTH_TOKEN_EXPIRED: 'AUTH_002',
  AUTH_UNAUTHORIZED: 'AUTH_003',
  PROFILE_NOT_FOUND: 'PROFILE_004',
  TRACKING_SYNC_FAILED: 'TRACKING_011',
  AI_LIMIT_EXCEEDED: 'AI_007',
  INTERNAL_SERVER_ERROR: 'SYS_500',
};

const successResponse = (res, data, message = 'Success', status = 200) => {
  return res.status(status).json({
    success: true,
    message,
    data,
    errors: null,
  });
};

const errorResponse = (res, message, errorCode = ErrorCodes.INTERNAL_SERVER_ERROR, status = 500, errors = null) => {
  return res.status(status).json({
    success: false,
    message,
    data: null,
    errors: {
      code: errorCode,
      details: errors,
    },
  });
};

module.exports = {
  ErrorCodes,
  successResponse,
  errorResponse,
};
