import prisma from '../../db/client.js';

export async function listCategories(_req, res, next) {
  try {
    const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
    res.json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
}

export async function listAllProductsAdmin(_req, res, next) {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        category: { select: { id: true, name: true, slug: true, type: true } },
        tenurePlans: { orderBy: { months: 'asc' } },
      },
    });
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
}

export async function listProducts(req, res, next) {
  try {
    const { city, category, search } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const skip = (page - 1) * limit;

    const where = {
      isActive: true,
      ...(category ? { category: { slug: String(category) } } : {}),
      ...(city
        ? {
            inventories: {
              some: { city: { slug: String(city), isActive: true }, availableUnits: { gt: 0 } },
            },
          }
        : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: String(search), mode: 'insensitive' } },
              { description: { contains: String(search), mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          category: { select: { id: true, name: true, slug: true, type: true } },
          tenurePlans: { orderBy: { months: 'asc' } },
          inventories: {
            where: city ? { city: { slug: String(city) } } : undefined,
            include: { city: { select: { id: true, name: true, slug: true, deliverySlaHours: true } } },
          },
        },
      }),
    ]);

    res.json({
      success: true,
      data: products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getProductBySlug(req, res, next) {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: {
        category: { select: { id: true, name: true, slug: true, type: true } },
        tenurePlans: { orderBy: { months: 'asc' } },
        inventories: {
          include: { city: { select: { id: true, name: true, slug: true, deliverySlaHours: true } } },
        },
      },
    });

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Product not found' },
      });
    }

    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const { title, slug, description, categoryId, securityDeposit, specs, images, tenurePlans, cityStock } =
      req.body;

    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) {
      return res.status(409).json({
        success: false,
        error: { code: 'PRODUCT_EXISTS', message: 'Product with this slug already exists' },
      });
    }

    const product = await prisma.$transaction(async (tx) => {
      return tx.product.create({
        data: {
          title,
          slug,
          description,
          categoryId,
          securityDeposit,
          specs: specs ?? undefined,
          images: images ?? [],
          tenurePlans: { create: tenurePlans },
          inventories: cityStock?.length
            ? {
                create: cityStock.map((s) => ({
                  cityId: s.cityId,
                  totalUnits: s.units,
                  availableUnits: s.units,
                })),
              }
            : undefined,
        },
        include: {
          category: true,
          tenurePlans: { orderBy: { months: 'asc' } },
          inventories: true,
        },
      });
    });

    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Product not found' },
      });
    }

    const updated = await prisma.product.update({
      where: { id },
      data: req.body,
      include: {
        category: true,
        tenurePlans: { orderBy: { months: 'asc' } },
      },
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}
