import prisma from '../../db/client.js';

export async function listCities(req, res, next) {
  try {
    const search = String(req.query.search || '').trim();
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50));

    const where = {
      isActive: true,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { state: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [total, cities] = await Promise.all([
      prisma.city.count({ where }),
      prisma.city.findMany({
        where,
        orderBy: [{ deliverySlaHours: 'asc' }, { name: 'asc' }],
        take: limit,
      }),
    ]);

    res.json({ success: true, data: cities, pagination: { total, limit } });
  } catch (err) {
    next(err);
  }
}

export async function createCity(req, res, next) {
  try {
    const { name, slug, state, deliverySlaHours } = req.body;
    const existing = await prisma.city.findFirst({
      where: { OR: [{ slug }, { name }] },
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        error: { code: 'CITY_EXISTS', message: 'City with this name or slug already exists' },
      });
    }

    const city = await prisma.$transaction(async (tx) => {
      const created = await tx.city.create({
        data: { name, slug, state, deliverySlaHours },
      });
      const products = await tx.product.findMany({ where: { isActive: true }, select: { id: true } });
      if (products.length > 0) {
        await tx.cityInventory.createMany({
          data: products.map((p) => ({
            productId: p.id,
            cityId: created.id,
            totalUnits: 10,
            availableUnits: 10,
          })),
          skipDuplicates: true,
        });
      }
      return created;
    });
    res.status(201).json({ success: true, data: city });
  } catch (err) {
    next(err);
  }
}
