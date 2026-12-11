import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../app';
import { AuthPayload } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_key';

export interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
}

/**
 * Verifies the Bearer JWT token and attaches the decoded user payload to req.user.
 */
export function authenticate(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(new AppError('Authentication required', 401));
    return;
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthPayload;
    req.user = decoded;
    next();
  } catch {
    next(new AppError('Invalid or expired token', 401));
  }
}

/**
 * Restricts access to admin users only. Must be used after authenticate middleware.
 */
export function requireAdmin(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user || req.user.role !== 'admin') {
    next(new AppError('Admin access required', 403));
    return;
  }
  next();
}
