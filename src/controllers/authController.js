const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const User = require('../models/User');
const { successResponse, errorResponse, ErrorCodes } = require('../utils/apiResponse');

// Validation schemas using Zod
const RegisterSchema = z.zod ? z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().optional(),
}) : z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().optional(),
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

const register = async (req, res) => {
  try {
    const validated = RegisterSchema.parse(req.body);
    const existing = await User.findOne({ email: validated.email });
    if (existing) {
      return errorResponse(res, 'Email already registered', ErrorCodes.AUTH_INVALID_CREDENTIALS, 400);
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(validated.password, salt);

    const user = new User({
      email: validated.email,
      passwordHash,
      name: validated.name || 'Parent',
    });
    await user.save();

    const accessToken = jwt.sign({ userId: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign({ userId: user._id, email: user.email }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

    return successResponse(res, {
      user: { id: user._id, email: user.email, name: user.name },
      accessToken,
      refreshToken,
    }, 'Registration successful', 201);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return errorResponse(res, 'Validation error', ErrorCodes.AUTH_INVALID_CREDENTIALS, 400, err.errors);
    }
    return errorResponse(res, 'Internal server error', ErrorCodes.INTERNAL_SERVER_ERROR, 500, err.message);
  }
};

const login = async (req, res) => {
  try {
    const validated = LoginSchema.parse(req.body);
    const user = await User.findOne({ email: validated.email });
    if (!user) {
      return errorResponse(res, 'Invalid credentials', ErrorCodes.AUTH_INVALID_CREDENTIALS, 401);
    }

    const validPass = await bcrypt.compare(validated.password, user.passwordHash);
    if (!validPass) {
      return errorResponse(res, 'Invalid credentials', ErrorCodes.AUTH_INVALID_CREDENTIALS, 401);
    }

    const accessToken = jwt.sign({ userId: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign({ userId: user._id, email: user.email }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

    return successResponse(res, {
      user: { id: user._id, email: user.email, name: user.name, journey: user.journey },
      accessToken,
      refreshToken,
    }, 'Login successful');
  } catch (err) {
    if (err instanceof z.ZodError) {
      return errorResponse(res, 'Validation error', ErrorCodes.AUTH_INVALID_CREDENTIALS, 400, err.errors);
    }
    return errorResponse(res, 'Internal server error', ErrorCodes.INTERNAL_SERVER_ERROR, 500, err.message);
  }
};

const refresh = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return errorResponse(res, 'Refresh token missing', ErrorCodes.AUTH_UNAUTHORIZED, 400);
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const accessToken = jwt.sign({ userId: decoded.userId, email: decoded.email }, process.env.JWT_SECRET, { expiresIn: '15m' });
    return successResponse(res, { accessToken }, 'Access token refreshed');
  } catch (err) {
    return errorResponse(res, 'Invalid or expired refresh token', ErrorCodes.AUTH_TOKEN_EXPIRED, 403);
  }
};

module.exports = {
  register,
  login,
  refresh,
};
