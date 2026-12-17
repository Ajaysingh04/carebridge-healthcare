import Session from '../models/Session.js';
import { isDatabaseReady } from '../config/database.js';
import { hashSessionToken } from '../utils/security.js';

export async function authenticate(req, _res, next) {
  try {
    if (!isDatabaseReady()) {
      const error = new Error('Database is unavailable');
      error.statusCode = 503;
      error.code = 'DATABASE_UNAVAILABLE';
      throw error;
    }
    const token = req.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token) {
      const error = new Error('Sign in to continue');
      error.statusCode = 401;
      error.code = 'AUTH_REQUIRED';
      throw error;
    }
    const session = await Session.findOne({ tokenHash: hashSessionToken(token), expiresAt: { $gt: new Date() } }).populate('user');
    if (!session || !session.user || session.user.accountStatus !== 'active') {
      const error = new Error('Your session is invalid or expired');
      error.statusCode = 401;
      error.code = 'SESSION_INVALID';
      throw error;
    }
    req.user = session.user;
    req.session = session;
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      const error = new Error('You do not have permission to perform this action');
      error.statusCode = 403;
      error.code = 'FORBIDDEN';
      return next(error);
    }
    next();
  };
}
