import { Router } from 'express';
import upload from '../config/upload.js';
import { submitKyc, getKycStatus } from '../controllers/kycController.js';
import { requireAuth } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/status', requireAuth, getKycStatus);
router.post(
  '/submit',
  requireAuth,
  upload.fields([
    { name: 'docFile', maxCount: 1 },
    { name: 'workProofFile', maxCount: 1 },
  ]),
  submitKyc
);

export default router;
