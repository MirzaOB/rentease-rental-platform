import { Router } from 'express';
import { z } from 'zod';
import {
  getLiveAnnouncementsQuery,
  createAnnouncement,
} from '../controllers/realtimeController.js';
import { requireAuth, requireRole } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';

const router = Router();

const createAnnouncementSchema = z.object({
  message: z.string().min(3).max(240),
  cityName: z.string().min(2).max(80).optional(),
});

router.get('/announcements/live', getLiveAnnouncementsQuery);
router.post(
  '/announcements',
  requireAuth,
  requireRole('ADMIN'),
  validate(createAnnouncementSchema),
  createAnnouncement
);

export default router;
