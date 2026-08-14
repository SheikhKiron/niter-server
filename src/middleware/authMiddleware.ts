import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { verifyJWT } from '../utils/jwt';

export interface AuthRequest extends Request {
  user?: jwt.JwtPayload;
}

export const protect = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  let token = req.headers.authorization?.split(' ')[1];
  if (!token)
    return res
      .status(401)
      .json({ message: 'Not authorized, no token provided.' });
  try {
    const decoded = verifyJWT(token) as jwt.JwtPayload;
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Not authorized, token invalid.' });
  }
};

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role as string)) {
      return res
        .status(403)
        .json({
          message: `Role ${req.user?.role} is not allowed to access this resource.`,
        });
    }
    next();
  };
};
