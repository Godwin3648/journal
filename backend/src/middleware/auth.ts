import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_trading_journal_key_1337';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
  };
}

export const authenticateJWT = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (authHeader) {
    const token = authHeader.split(' ')[1]; // Expecting "Bearer <token>"

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(403).json({ error: 'Forbidden: Invalid or expired token' });
      }

      if (decoded && typeof decoded === 'object' && 'id' in decoded) {
        req.user = { id: decoded.id as string };
        next();
      } else {
        return res.status(403).json({ error: 'Forbidden: Invalid token structure' });
      }
    });
  } else {
    res.status(401).json({ error: 'Unauthorized: Authentication token is required' });
  }
};
