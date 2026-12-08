import path from 'path';
import fs from 'fs';
import sharp from 'sharp';
import prisma from '../../db/client.js';

const uploadDir = path.resolve(process.env.UPLOAD_DIR || 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

export async function uploadProductImage(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: { code: 'NO_FILE', message: 'Please select an image file to upload' },
      });
    }

    const filename = `product-${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
    const outputPath = path.join(uploadDir, filename);

    // Convert uploaded image (PNG, JPG, etc.) into WebP with quality optimization
    await sharp(req.file.buffer)
      .webp({ quality: 80 })
      .toFile(outputPath);

    const imageUrl = `/api/v1/uploads/${filename}`;

    res.json({
      success: true,
      data: {
        imageUrl,
        filename,
        format: 'webp',
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function convertUrlToWebp(req, res, next) {
  try {
    const { url } = req.body;
    if (!url || typeof url !== 'string' || !url.startsWith('http')) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_URL', message: 'A valid http(s) image URL is required' },
      });
    }

    const response = await fetch(url);
    if (!response.ok) {
      return res.status(400).json({
        success: false,
        error: { code: 'FETCH_FAILED', message: 'Failed to fetch image from URL' },
      });
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const filename = `product-${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
    const outputPath = path.join(uploadDir, filename);

    await sharp(buffer)
      .webp({ quality: 80 })
      .toFile(outputPath);

    const imageUrl = `/api/v1/uploads/${filename}`;

    res.json({
      success: true,
      data: {
        imageUrl,
        filename,
        format: 'webp',
      },
    });
  } catch (err) {
    next(err);
  }
}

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
          ...(req.user ? { tenurePlans: { orderBy: { months: 'asc' } } } : {}),
          inventories: {
            where: city ? { city: { slug: String(city) } } : undefined,
            include: { city: { select: { id: true, name: true, slug: true, deliverySlaHours: true } } },
          },
        },
      }),
    ]);

    const visibleProducts = req.user
      ? products
      : products.map(({ securityDeposit: _, ...rest }) => rest);

    res.json({
      success: true,
      data: visibleProducts,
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
    const citySlug = req.query.city ? String(req.query.city) : null;
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: {
        category: { select: { id: true, name: true, slug: true, type: true } },
        tenurePlans: { orderBy: { months: 'asc' } },
        inventories: {
          where: citySlug ? { city: { slug: citySlug } } : undefined,
          take: citySlug ? 1 : 20,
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
