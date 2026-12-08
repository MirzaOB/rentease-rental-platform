import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import {
  listCategories,
  listAllProductsAdmin,
  listProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  uploadProductImage,
  convertUrlToWebp,
} from '../controllers/productController.js';
import { validate } from '../middlewares/validate.js';
import { optionalAuth, requireAuth, requireRole } from '../middlewares/authMiddleware.js';

const router = Router();
const uploadMem = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

const createProductSchema = z.object({
  title: z.string().min(3).max(160),
  slug: z.string().min(3).max(160).regex(/^[a-z0-9-]+$/),
  description: z.string().min(10),
  categoryId: z.string().min(1),
  securityDeposit: z.number().int().min(0),
  images: z.array(z.string()).optional(),
  specs: z.record(z.any()).optional(),
  tenurePlans: z
    .array(
      z.object({
        months: z.number().int().positive(),
        monthlyRent: z.number().int().positive(),
      })
    )
    .min(1),
  cityStock: z
    .array(
      z.object({
        cityId: z.string().min(1),
        units: z.number().int().min(0),
      })
    )
    .optional(),
});

const updateProductSchema = z.object({
  title: z.string().min(3).max(160).optional(),
  description: z.string().min(10).optional(),
  securityDeposit: z.number().int().min(0).optional(),
  images: z.array(z.string()).optional(),
  specs: z.record(z.any()).optional(),
  isActive: z.boolean().optional(),
});

router.get('/categories', listCategories);
router.get('/admin/all', requireAuth, requireRole('ADMIN'), listAllProductsAdmin);
router.get('/', optionalAuth, listProducts);
router.get('/:slug', requireAuth, getProductBySlug);

// WebP image upload and conversion routes (Admin only)
router.post(
  '/upload-image',
  requireAuth,
  requireRole('ADMIN'),
  uploadMem.single('image'),
  uploadProductImage
);

router.post(
  '/convert-url-to-webp',
  requireAuth,
  requireRole('ADMIN'),
  convertUrlToWebp
);

router.post('/', requireAuth, requireRole('ADMIN'), validate(createProductSchema), createProduct);
router.patch('/:id', requireAuth, requireRole('ADMIN'), validate(updateProductSchema), updateProduct);

export default router;
