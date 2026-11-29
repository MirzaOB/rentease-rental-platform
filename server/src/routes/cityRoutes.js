import { Router } from 'express';
import { z } from 'zod';
import { listCities, createCity } from '../controllers/cityController.js';
import { validate } from '../middlewares/validate.js';
import { requireAuth, requireRole } from '../middlewares/authMiddleware.js';

const router = Router();

const createCitySchema = z.object({
  name: z.string().min(2).max(80),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/),
  state: z.string().min(2).max(80),
  deliverySlaHours: z.number().int().min(12).max(240).optional(),
});

router.get('/', listCities);
router.post('/', requireAuth, requireRole('ADMIN'), validate(createCitySchema), createCity);

export default router;
