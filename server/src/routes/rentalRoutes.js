import { Router } from 'express';
import { z } from 'zod';
import {
  checkout,
  getMyRentals,
  extendRental,
  requestReturn,
} from '../controllers/rentalController.js';
import { requireAuth } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';

const router = Router();

const checkoutSchema = z.object({
  citySlug: z.string().min(1),
  deliveryAddress: z.string().min(10).max(400),
  deliveryDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Invalid delivery date',
  }),
  deliverySlot: z.enum([
    'Morning (9 AM - 1 PM)',
    'Afternoon (1 PM - 5 PM)',
    'Evening (5 PM - 9 PM)',
  ]),
  paymentMethod: z.enum(['UPI', 'CARD', 'NETBANKING']).default('UPI'),
  simulateOutcome: z.enum(['SUCCESS', 'FAILED']).default('SUCCESS'),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        tenureMonths: z.number().int().positive(),
        quantity: z.number().int().min(1).max(10),
      })
    )
    .min(1),
});

const extendSchema = z.object({
  additionalMonths: z.number().int().refine((v) => [3, 6, 12].includes(v), {
    message: 'additionalMonths must be 3, 6, or 12',
  }),
});

router.get('/my-rentals', requireAuth, getMyRentals);
router.post('/checkout', requireAuth, validate(checkoutSchema), checkout);
router.patch('/:rentalItemId/extend', requireAuth, validate(extendSchema), extendRental);
router.post('/:rentalItemId/return-request', requireAuth, requestReturn);

export default router;
