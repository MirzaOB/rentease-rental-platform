import { z } from 'zod';
import prisma from '../../db/client.js';

const createTicketSchema = z.object({
  rentalItemId: z.string().min(1),
  issueType: z.enum(['REPAIR', 'REPLACEMENT', 'RELOCATION', 'CLEANING']),
  description: z.string().min(10).max(500),
  preferredDate: z
    .string()
    .refine((v) => !Number.isNaN(Date.parse(v)), { message: 'Invalid preferred date' })
    .optional(),
});

export async function createTicket(req, res, next) {
  try {
    const parsed = createTicketSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(422).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
        },
      });
    }

    const { rentalItemId, issueType, description, preferredDate } = parsed.data;

    const item = await prisma.rentalItem.findUnique({
      where: { id: rentalItemId },
      include: { order: { select: { userId: true } } },
    });

    if (!item || item.order.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Rental item not found' },
      });
    }

    const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const ticket = await prisma.maintenanceTicket.create({
      data: {
        rentalItemId,
        userId: req.user.id,
        issueType,
        description: description.trim(),
        preferredDate: preferredDate ? new Date(preferredDate) : null,
        photoUrl,
      },
      include: {
        rentalItem: {
          include: { product: { select: { title: true, slug: true } } },
        },
      },
    });

    res.status(201).json({ success: true, data: ticket });
  } catch (err) {
    next(err);
  }
}

export async function getMyTickets(req, res, next) {
  try {
    const tickets = await prisma.maintenanceTicket.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        rentalItem: {
          include: { product: { select: { title: true, slug: true } } },
        },
      },
    });
    res.json({ success: true, data: tickets });
  } catch (err) {
    next(err);
  }
}
