import { Router } from 'express';
import { z } from 'zod';
import { register, login, getMe } from '../controllers/authController.js';
import { validate } from '../middlewares/validate.js';
import { requireAuth } from '../middlewares/authMiddleware.js';

const ALLOWED_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'aol.com',
]);

function isAllowedEmail(email) {
  const domain = email.split('@')[1];
  if (!domain) return false;
  if (ALLOWED_EMAIL_DOMAINS.has(domain)) return true;
  return /^yahoo\.(com|co\.[a-z]{2}|com\.[a-z]{2}|[a-z]{2})$/.test(domain);
}

const allowedEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email()
  .refine(isAllowedEmail, {
    message: 'Only Gmail, Outlook, Hotmail, Live, iCloud, Yahoo, or AOL email addresses are allowed.',
  });

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: allowedEmailSchema,
  phone: z.string().min(8).max(15).optional(),
  password: z.string().min(6).max(100),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/me', requireAuth, getMe);

export default router;
