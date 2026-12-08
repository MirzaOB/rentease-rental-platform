import { Router } from 'express';
import path from 'path';
import fs from 'fs';
import prisma from '../../db/client.js';
import { requireAuth } from '../middlewares/authMiddleware.js';

const router = Router();
const uploadDir = path.resolve(process.env.UPLOAD_DIR || 'uploads');

router.get('/:filename', async (req, res, next) => {
  try {
    const safeName = path.basename(req.params.filename);
    const fullPath = path.join(uploadDir, safeName);

    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'File not found' },
      });
    }

    // Public product images (WebP catalog photos) do not require authentication
    if (safeName.startsWith('product-')) {
      return res.sendFile(fullPath);
    }

    // Customer private documents (KYC, maintenance proof) require authentication & authorization
    return requireAuth(req, res, async () => {
      try {
        if (req.user.role !== 'ADMIN') {
          const fileUrl = `/uploads/${safeName}`;
          const [kycOwner, ticketOwner] = await Promise.all([
            prisma.kycDocument.findFirst({
              where: {
                userId: req.user.id,
                OR: [{ docUrl: fileUrl }, { workOrStudentProofUrl: fileUrl }],
              },
              select: { id: true },
            }),
            prisma.maintenanceTicket.findFirst({
              where: { userId: req.user.id, photoUrl: fileUrl },
              select: { id: true },
            }),
          ]);

          if (!kycOwner && !ticketOwner) {
            return res.status(403).json({
              success: false,
              error: { code: 'FORBIDDEN', message: 'Access denied to this document' },
            });
          }
        }

        res.sendFile(fullPath);
      } catch (authErr) {
        next(authErr);
      }
    });
  } catch (err) {
    next(err);
  }
});

export default router;
