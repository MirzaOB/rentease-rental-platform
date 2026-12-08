import prisma from '../../db/client.js';

export async function getKpis(_req, res, next) {
  try {
    const [activeItems, invAgg, openTickets, pendingKyc, resolvedTickets, orderingUsers] =
      await Promise.all([
        prisma.rentalItem.findMany({
          where: { status: { in: ['PENDING_DELIVERY', 'ACTIVE', 'EXTENDED'] } },
          select: { monthlyRent: true },
        }),
        prisma.cityInventory.aggregate({
          _sum: { totalUnits: true, availableUnits: true },
        }),
        prisma.maintenanceTicket.count({
          where: { status: { not: 'RESOLVED' } },
        }),
        prisma.user.count({
          where: { kycStatus: 'SUBMITTED' },
        }),
        prisma.maintenanceTicket.findMany({
          where: { status: 'RESOLVED' },
          select: { createdAt: true, updatedAt: true },
        }),
        prisma.user.findMany({
          where: { orders: { some: {} } },
          select: {
            _count: { select: { orders: true } },
            orders: { select: { rentalItems: { select: { status: true } } } },
          },
        }),
      ]);

    const activeRentals = activeItems.length;
    const mrr = activeItems.reduce((sum, i) => sum + i.monthlyRent, 0);
    const totalUnits = invAgg._sum.totalUnits || 0;
    const availableUnits = invAgg._sum.availableUnits || 0;
    const utilizationRate =
      totalUnits > 0 ? Math.round(((totalUnits - availableUnits) / totalUnits) * 100) : 0;

    const avgResolutionHours = resolvedTickets.length
      ? Number(
          (
            resolvedTickets.reduce(
              (sum, t) => sum + Math.max(0, t.updatedAt - t.createdAt) / 3600000,
              0
            ) / resolvedTickets.length
          ).toFixed(1)
        )
      : 0;

    const retainedUsers = orderingUsers.filter(
      (u) =>
        u._count.orders > 1 ||
        u.orders.some((o) => o.rentalItems.some((ri) => ri.status === 'EXTENDED'))
    ).length;
    const retentionRate = orderingUsers.length
      ? Math.round((retainedUsers / orderingUsers.length) * 100)
      : 0;

    res.json({
      success: true,
      data: {
        activeRentals,
        mrr,
        utilizationRate,
        openTickets,
        pendingKyc,
        retentionRate,
        avgResolutionHours,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function listUsers(_req, res, next) {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        kycStatus: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
    });
    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
}

export async function getKycQueue(_req, res, next) {
  try {
    const users = await prisma.user.findMany({
      where: { kycStatus: 'SUBMITTED' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        kycStatus: true,
        kycDocuments: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      orderBy: { updatedAt: 'asc' },
    });
    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
}

export async function reviewKyc(req, res, next) {
  try {
    const { userId } = req.params;
    const { status, adminNotes } = req.body;

    const updated = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId },
        data: { kycStatus: status },
        select: { id: true, name: true, email: true, kycStatus: true },
      });

      const latestDoc = await tx.kycDocument.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });

      if (latestDoc) {
        await tx.kycDocument.update({
          where: { id: latestDoc.id },
          data: { adminNotes: adminNotes || null, reviewedAt: new Date() },
        });
      }

      if (status === 'APPROVED') {
        await tx.order.updateMany({
          where: { userId, orderStatus: 'KYC_PENDING' },
          data: { orderStatus: 'CONFIRMED' },
        });
      }

      return user;
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function listOrders(_req, res, next) {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, kycStatus: true } },
        city: { select: { id: true, name: true, slug: true } },
        rentalItems: {
          include: {
            product: { select: { id: true, title: true, slug: true } },
            returnInspection: true,
          },
        },
      },
    });
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const { orderId } = req.params;
    const { orderStatus } = req.body;

    const order = await prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id: orderId },
        data: { orderStatus },
        include: { rentalItems: true },
      });

      if (orderStatus === 'DELIVERED') {
        const now = new Date();
        for (const item of updated.rentalItems) {
          if (item.status === 'PENDING_DELIVERY') {
            const endDate = new Date(now);
            endDate.setMonth(endDate.getMonth() + item.tenureMonths);
            await tx.rentalItem.update({
              where: { id: item.id },
              data: { status: 'ACTIVE', startDate: now, endDate },
            });
          }
        }
      }

      return updated;
    });

    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

export async function listTickets(_req, res, next) {
  try {
    const tickets = await prisma.maintenanceTicket.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        rentalItem: {
          include: { product: { select: { title: true } } },
        },
      },
    });
    res.json({ success: true, data: tickets });
  } catch (err) {
    next(err);
  }
}

export async function updateTicket(req, res, next) {
  try {
    const { ticketId } = req.params;
    const { status, resolutionNotes } = req.body;

    const ticket = await prisma.maintenanceTicket.update({
      where: { id: ticketId },
      data: {
        status,
        ...(resolutionNotes !== undefined ? { resolutionNotes } : {}),
      },
    });

    res.json({ success: true, data: ticket });
  } catch (err) {
    next(err);
  }
}

export async function inspectReturn(req, res, next) {
  try {
    const { rentalItemId } = req.params;
    const { conditionStatus, damageDeduction } = req.body;

    const inspection = await prisma.$transaction(async (tx) => {
      const item = await tx.rentalItem.findUnique({
        where: { id: rentalItemId },
        include: { order: { select: { cityId: true } } },
      });

      if (!item) {
        const err = new Error('Rental item not found');
        err.statusCode = 404;
        err.code = 'NOT_FOUND';
        throw err;
      }

      if (item.status === 'RETURNED') {
        const err = new Error('Item has already been returned and inspected');
        err.statusCode = 400;
        err.code = 'ALREADY_RETURNED';
        throw err;
      }

      if (damageDeduction > item.depositAmount) {
        const err = new Error('Damage deduction cannot exceed deposit amount');
        err.statusCode = 400;
        err.code = 'INVALID_DEDUCTION';
        throw err;
      }

      const refundAmount = item.depositAmount - damageDeduction;

      const created = await tx.returnInspection.create({
        data: {
          rentalItemId,
          pickupDate: new Date(),
          conditionStatus,
          damageDeduction,
          refundAmount,
          refundStatus: 'PROCESSED',
          inspectedBy: req.user.id,
        },
      });

      await tx.rentalItem.update({
        where: { id: rentalItemId },
        data: { status: 'RETURNED' },
      });

      await tx.cityInventory.updateMany({
        where: { productId: item.productId, cityId: item.order.cityId },
        data: { availableUnits: { increment: 1 } },
      });

      return created;
    });

    res.status(201).json({ success: true, data: inspection });
  } catch (err) {
    next(err);
  }
}

export async function listInventory(_req, res, next) {
  try {
    const items = await prisma.cityInventory.findMany({
      include: {
        product: { select: { title: true, slug: true } },
        city: { select: { name: true, slug: true } },
      },
      orderBy: [{ city: { deliverySlaHours: 'asc' } }, { city: { name: 'asc' } }, { product: { title: 'asc' } }],
      take: 100,
    });
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

export async function updateInventory(req, res, next) {
  try {
    const { inventoryId } = req.params;
    const { totalUnits, availableUnits } = req.body;

    if (availableUnits > totalUnits) {
      return res.status(422).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'availableUnits cannot exceed totalUnits' },
      });
    }

    const updated = await prisma.cityInventory.update({
      where: { id: inventoryId },
      data: { totalUnits, availableUnits },
    });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}
