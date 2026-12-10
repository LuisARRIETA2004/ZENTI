import { timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { createAdminSession } from '../middleware/auth.middleware.js';

const router = Router();

const matchesSecret = (candidate: string, expected: string): boolean => {
  const candidateBuffer = Buffer.from(candidate);
  const expectedBuffer = Buffer.from(expected);

  return candidateBuffer.length === expectedBuffer.length
    && timingSafeEqual(candidateBuffer, expectedBuffer);
};

router.post('/login', (req, res) => {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    res.status(503).json({ error: 'La autenticación administrativa no está configurada' });
    return;
  }

  const body: unknown = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    res.status(400).json({ error: 'Se requieren correo y contraseña' });
    return;
  }

  const credentials = body as Record<string, unknown>;
  const { email, password } = credentials;

  if (
    typeof email !== 'string'
    || typeof password !== 'string'
    || !matchesSecret(email, ADMIN_EMAIL)
    || !matchesSecret(password, ADMIN_PASSWORD)
  ) {
    res.status(401).json({ error: 'Credenciales inválidas' });
    return;
  }

  res.json({
    token: createAdminSession(),
    expiresIn: 8 * 60 * 60,
  });
});

export default router;
