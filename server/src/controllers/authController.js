import { resolveMx } from 'node:dns/promises';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../db/client.js';

async function hasValidMxRecord(email) {
  const domain = email.split('@')[1];
  if (!domain) return false;
  let timer;
  try {
    const records = await Promise.race([
      resolveMx(domain),
      new Promise((_, reject) => {
        timer = setTimeout(
          () => reject(Object.assign(new Error('DNS timeout'), { code: 'ETIMEOUT' })),
          2500
        );
      }),
    ]);
    return Array.isArray(records) && records.some((r) => r.exchange && r.exchange !== '.');
  } catch (err) {
    // Fail open on transient DNS timeouts; reject nonexistent/non-mail domains
    if (['ENOTFOUND', 'ENODATA', 'ENOTIMP'].includes(err.code)) return false;
    return true;
  } finally {
    clearTimeout(timer);
  }
}

const USER_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  kycStatus: true,
  createdAt: true,
};

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

export async function register(req, res, next) {
  try {
    const { name, email, phone, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    if (!(await hasValidMxRecord(normalizedEmail))) {
      return res.status(422).json({
        success: false,
        error: {
          code: 'INVALID_EMAIL_DOMAIN',
          message: 'Please use a genuine email address with a valid mail server.',
        },
      });
    }

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({
        success: false,
        error: { code: 'EMAIL_EXISTS', message: 'An account with this email already exists' },
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name: name.trim(), email: normalizedEmail, phone, passwordHash },
      select: USER_SELECT,
    });

    res.status(201).json({
      success: true,
      data: { user, token: signToken(user) },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const userRecord = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!userRecord || !(await bcrypt.compare(password, userRecord.passwordHash))) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
      });
    }

    const { passwordHash: _, ...user } = userRecord;
    res.json({
      success: true,
      data: { user, token: signToken(user) },
    });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: USER_SELECT,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'User not found' },
      });
    }

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}
