import { randomBytes } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const sessions = new Map<string, number>();

export const createAdminSession = (): string => {
  const now = Date.now();

  for (const [token, expiresAt] of sessions) {
    if (expiresAt <= now) {
      sessions.delete(token);
    }
  }

  const token = randomBytes(32).toString('hex');
  sessions.set(token, now + SESSION_TTL_MS);
  return token;
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
  const authorization = req.header('authorization');
  const [scheme, token] = authorization?.split(' ') ?? [];
  const expiresAt = scheme === 'Bearer' && token ? sessions.get(token) : undefined;

  if (!expiresAt || expiresAt <= Date.now()) {
    if (token) {
      sessions.delete(token);
    }
    res.status(401).json({ error: 'Sesión administrativa inválida o expirada' });
    return;
  }

  next();
};
