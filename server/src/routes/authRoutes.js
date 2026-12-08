import { createRequire } from 'node:module';
import { Router } from 'express';
import { z } from 'zod';
import { register, login, getMe } from '../controllers/authController.js';
import { validate } from '../middlewares/validate.js';
import { requireAuth } from '../middlewares/authMiddleware.js';

const require = createRequire(import.meta.url);
const DISPOSABLE_DOMAINS = new Set(require('disposable-email-domains'));

function isDisposableEmail(email) {
  const domain = email.split('@')[1];
  if (!domain) return true;
  const parts = domain.split('.');
  for (let i = 0; i < parts.length - 1; i += 1) {
    if (DISPOSABLE_DOMAINS.has(parts.slice(i).join('.'))) return true;
  }
  return false;
}

const genuineEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email()
  .refine((email) => !isDisposableEmail(email), {
    message: 'Temporary or disposable email addresses are not allowed. Please use a genuine email.',
  });

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: genuineEmailSchema,
  phone: z.string().min(8).max(15).optional(),
  password: z.string().min(6).max(100),
});

const loginSchema = z.object({
  email: genuineEmailSchema,
  password: z.string().min(1),
});

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/me', requireAuth, getMe);

export default router;
