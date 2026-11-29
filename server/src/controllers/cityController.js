import prisma from '../../db/client.js';

export async function listCities(_req, res, next) {
  try {
    const cities = await prisma.city.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
    res.json({ success: true, data: cities });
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

    const city = await prisma.city.create({
      data: { name, slug, state, deliverySlaHours },
    });
    res.status(201).json({ success: true, data: city });
  } catch (err) {
    next(err);
  }
}
