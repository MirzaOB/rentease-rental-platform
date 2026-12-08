import { Router } from 'express';
import { z } from 'zod';
import {
  getKpis,
  getKycQueue,
  reviewKyc,
  listOrders,
  updateOrderStatus,
  listTickets,
  updateTicket,
  inspectReturn,
  listInventory,
  updateInventory,
  listUsers,
} from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';

const router = Router();

router.use(requireAuth, requireRole('ADMIN'));

const kycReviewSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  adminNotes: z.string().max(300).optional(),
});

const orderStatusSchema = z.object({
  orderStatus: z.enum([
    'PLACED',
    'KYC_PENDING',
    'CONFIRMED',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
  ]),
});

const ticketUpdateSchema = z.object({
  status: z.enum(['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED']),
  resolutionNotes: z.string().max(400).optional(),
});

const inspectSchema = z.object({
  conditionStatus: z.enum(['GOOD', 'MINOR_WEAR', 'DAMAGED']),
  damageDeduction: z.number().int().min(0),
});

const inventorySchema = z.object({
  totalUnits: z.number().int().min(0),
  availableUnits: z.number().int().min(0),
});

router.get('/kpis', getKpis);
router.get('/users', listUsers);
router.get('/kyc-queue', getKycQueue);
router.patch('/kyc/:userId/review', validate(kycReviewSchema), reviewKyc);
router.get('/orders', listOrders);
router.patch('/orders/:orderId/status', validate(orderStatusSchema), updateOrderStatus);
router.get('/tickets', listTickets);
router.patch('/tickets/:ticketId', validate(ticketUpdateSchema), updateTicket);
router.post('/returns/:rentalItemId/inspect', validate(inspectSchema), inspectReturn);
router.get('/inventory', listInventory);
router.patch('/inventory/:inventoryId', validate(inventorySchema), updateInventory);

export default router;
