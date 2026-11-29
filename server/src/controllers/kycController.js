import { z } from 'zod';
import prisma from '../../db/client.js';

const kycBodySchema = z.object({
  idType: z.enum(['AADHAAR', 'PAN', 'PASSPORT', 'DRIVING_LICENSE']),
  idNumber: z.string().min(4).max(40),
});

export async function submitKyc(req, res, next) {
  try {
    const parsed = kycBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(422).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
        },
      });
    }

    const docFile = req.files?.docFile?.[0];
    if (!docFile) {
      return res.status(422).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Government ID document file is required' },
      });
    }

    const workProofFile = req.files?.workProofFile?.[0];
    const docUrl = `/uploads/${docFile.filename}`;
    const workOrStudentProofUrl = workProofFile ? `/uploads/${workProofFile.filename}` : null;

    const result = await prisma.$transaction(async (tx) => {
      const kycDoc = await tx.kycDocument.create({
        data: {
          userId: req.user.id,
          idType: parsed.data.idType,
          idNumber: parsed.data.idNumber.trim(),
          docUrl,
          workOrStudentProofUrl,
        },
      });

      const user = await tx.user.update({
        where: { id: req.user.id },
        data: { kycStatus: 'SUBMITTED' },
        select: { id: true, kycStatus: true },
      });

      return { kycStatus: user.kycStatus, document: kycDoc };
    });

    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function getKycStatus(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        kycStatus: true,
        kycDocuments: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'User not found' },
      });
    }

    res.json({
      success: true,
      data: {
        kycStatus: user.kycStatus,
        latestDocument: user.kycDocuments[0] || null,
      },
    });
  } catch (err) {
    next(err);
  }
}
