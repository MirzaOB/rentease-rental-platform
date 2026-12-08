import crypto from 'node:crypto';
import prisma from '../../db/client.js';

export async function checkout(req, res, next) {
  try {
    const {
      citySlug,
      deliveryAddress,
      deliveryDate,
      deliverySlot,
      items,
      paymentMethod = 'UPI',
      simulateOutcome = 'SUCCESS',
    } = req.body;
    const userId = req.user.id;

    if (simulateOutcome === 'FAILED') {
      return res.status(402).json({
        success: false,
        error: {
          code: 'PAYMENT_FAILED',
          message: `${paymentMethod} payment was declined by the simulated gateway. Please retry.`,
        },
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { id: true, kycStatus: true },
      });
      if (!user) {
        const err = new Error('User not found');
        err.statusCode = 404;
        err.code = 'NOT_FOUND';
        throw err;
      }

      const city = await tx.city.findFirst({
        where: { slug: citySlug, isActive: true },
      });
      if (!city) {
        const err = new Error('Selected city is not active or does not exist');
        err.statusCode = 400;
        err.code = 'INVALID_CITY';
        throw err;
      }

      let totalMonthlyRent = 0;
      let totalDeposit = 0;
      const rentalItemsData = [];

      for (const item of items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          include: { tenurePlans: true },
        });

        if (!product || !product.isActive) {
          const err = new Error('One or more products are unavailable');
          err.statusCode = 400;
          err.code = 'PRODUCT_UNAVAILABLE';
          throw err;
        }

        const plan = product.tenurePlans.find((p) => p.months === item.tenureMonths);
        if (!plan) {
          const err = new Error(`Invalid tenure (${item.tenureMonths} mo) for ${product.title}`);
          err.statusCode = 400;
          err.code = 'INVALID_TENURE';
          throw err;
        }

        // Atomic conditional decrement prevents double-booking under concurrency
        const stockUpdate = await tx.cityInventory.updateMany({
          where: {
            productId: product.id,
            cityId: city.id,
            availableUnits: { gte: item.quantity },
          },
          data: {
            availableUnits: { decrement: item.quantity },
          },
        });

        if (stockUpdate.count === 0) {
          const err = new Error(`"${product.title}" is out of stock in ${city.name}`);
          err.statusCode = 409;
          err.code = 'OUT_OF_STOCK';
          throw err;
        }

        totalMonthlyRent += plan.monthlyRent * item.quantity;
        totalDeposit += product.securityDeposit * item.quantity;

        // Create one RentalItem per physical unit for independent maintenance & return tracking
        for (let u = 0; u < item.quantity; u++) {
          rentalItemsData.push({
            productId: product.id,
            tenureMonths: plan.months,
            monthlyRent: plan.monthlyRent,
            depositAmount: product.securityDeposit,
          });
        }
      }

      const order = await tx.order.create({
        data: {
          userId,
          cityId: city.id,
          deliveryAddress: deliveryAddress.trim(),
          deliveryDate: new Date(deliveryDate),
          deliverySlot,
          totalMonthlyRent,
          totalDeposit,
          paymentStatus: 'SIMULATED_PAID',
          orderStatus: user.kycStatus === 'APPROVED' ? 'CONFIRMED' : 'KYC_PENDING',
          rentalItems: {
            create: rentalItemsData,
          },
        },
        include: {
          city: { select: { name: true, slug: true, deliverySlaHours: true } },
          rentalItems: {
            include: { product: { select: { title: true, slug: true } } },
          },
        },
      });

      return { order, kycStatus: user.kycStatus };
    });

    const payment = {
      transactionId: `pay_sim_${crypto.randomBytes(6).toString('hex')}`,
      method: paymentMethod,
      amount: result.order.totalMonthlyRent + result.order.totalDeposit,
      status: 'SIMULATED_PAID',
    };

    res.status(201).json({ success: true, data: { ...result, payment } });
  } catch (err) {
    next(err);
  }
}

export async function getMyRentals(req, res, next) {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        city: { select: { name: true, slug: true } },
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

export async function extendRental(req, res, next) {
  try {
    const { rentalItemId } = req.params;
    const { additionalMonths } = req.body;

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

    if (['RETURN_REQUESTED', 'RETURNED'].includes(item.status)) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_STATE', message: 'Cannot extend an item marked for return' },
      });
    }

    const updatedEndDate = item.endDate
      ? new Date(new Date(item.endDate).setMonth(new Date(item.endDate).getMonth() + additionalMonths))
      : null;

    const updated = await prisma.rentalItem.update({
      where: { id: rentalItemId },
      data: {
        tenureMonths: { increment: additionalMonths },
        endDate: updatedEndDate,
        status: 'EXTENDED',
      },
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function requestReturn(req, res, next) {
  try {
    const { rentalItemId } = req.params;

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

    if (['RETURN_REQUESTED', 'RETURNED'].includes(item.status)) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_STATE', message: 'Return already requested or completed' },
      });
    }

    const updated = await prisma.rentalItem.update({
      where: { id: rentalItemId },
      data: { status: 'RETURN_REQUESTED' },
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}
