import { Router } from 'express';
import upload from '../config/upload.js';
import { createTicket, getMyTickets } from '../controllers/maintenanceController.js';
import { requireAuth } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/my-tickets', requireAuth, getMyTickets);
router.post('/', requireAuth, upload.single('photo'), createTicket);

export default router;
