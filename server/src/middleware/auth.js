import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import { HttpError, asyncHandler } from '../utils/helpers.js';

export const cookieOptions = () => ({
  httpOnly: true,
  secure: env.isProd || env.sameSite === 'none',
  sameSite: env.sameSite,
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

export const signToken = (user) => jwt.sign({ id: user._id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.token;
  if (!token) throw new HttpError(401, 'Please log in to continue');
  let payload;
  try { payload = jwt.verify(token, env.jwtSecret); }
  catch { throw new HttpError(401, 'Session expired. Please log in again'); }
  const user = await User.findById(payload.id);
  if (!user) throw new HttpError(401, 'Account no longer exists');
  req.user = user;
  next();
});

// Authorization is enforced here, on the server, regardless of what the UI shows.
export const requireRole = (...roles) => (req, _res, next) =>
  roles.includes(req.user?.role) ? next() : next(new HttpError(403, 'You do not have permission to do this'));
