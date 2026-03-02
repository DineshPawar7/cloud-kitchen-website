import { verifyToken } from '../config/jwt.js';
import { errorResponse } from '../config/response.js';

export const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 'Access denied. No token provided.', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return errorResponse(res, 'Token expired. Please login again.', 401);
    }
    return errorResponse(res, 'Invalid token.', 401);
  }
};

export const isOwner = (req, res, next) => {
  if (req.user?.role !== 'owner') {
    return errorResponse(res, 'Access denied. Owner privileges required.', 403);
  }
  next();
};