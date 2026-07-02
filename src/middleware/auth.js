const jwt = require('jsonwebtoken');
const { errorResponse, ErrorCodes } = require('../utils/apiResponse');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return errorResponse(res, 'Access token missing', ErrorCodes.AUTH_UNAUTHORIZED, 401);
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return errorResponse(res, 'Access token expired or invalid', ErrorCodes.AUTH_TOKEN_EXPIRED, 403);
    }
    req.user = decoded;
    next();
  });
};

module.exports = authenticateToken;
