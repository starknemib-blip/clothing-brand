import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ApiError } from './api.js';

function getJwtSecret() {
  return process.env.JWT_SECRET || 'mahyam_dev_secret_change_in_production';
}

export function signToken(userId) {
  return jwt.sign({ id: userId }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
}

export function sanitizeUser(user) {
  if (!user) return null;
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    avatar: user.avatar,
    addresses: user.addresses || [],
    wishlist: user.wishlist || [],
    createdAt: user.createdAt,
  };
}

export async function requireAuth(request) {
  let token = null;
  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else {
    const cookieToken = request.cookies?.get('token')?.value;
    if (cookieToken) token = cookieToken;
  }

  if (!token) {
    throw new ApiError('Authentication required. Please sign in.', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, getJwtSecret());
  } catch {
    throw new ApiError('Invalid or expired session token.', 401);
  }

  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) {
    throw new ApiError('Account unavailable or unauthorized.', 401);
  }

  return user;
}

export async function requireAdmin(request) {
  const user = await requireAuth(request);
  if (user.role !== 'admin') {
    throw new ApiError('Administrator access required.', 403);
  }
  return user;
}
