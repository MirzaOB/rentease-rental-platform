import { Router } from 'express';
import { z } from 'zod';
import {
  listCategories,
  listAllProductsAdmin,
  listProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
} from '../controllers/productController.js';
import { validate } from '../middlewares/validate.js';
import { requireAuth, requireRole } from '../middlewares/authMiddleware.js';

const router = Router();

const createProductSchema = z.object({
  title: z.string().min(3).max(160),
  slug: z.string().min(3).max(160).regex(/^[a-z0-9-]+$/),
  description: z.string().min(10),
  categoryId: z.string().min(1),
  securityDeposit: z.number().int().min(0),
  images: z.array(z.string().url()).optional(),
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
  images: z.array(z.string().url()).optional(),
  specs: z.record(z.any()).optional(),
  isActive: z.boolean().optional(),
});

router.get('/categories', listCategories);
router.get('/admin/all', requireAuth, requireRole('ADMIN'), listAllProductsAdmin);
router.get('/', listProducts);
router.get('/:slug', getProductBySlug);
router.post('/', requireAuth, requireRole('ADMIN'), validate(createProductSchema), createProduct);
router.patch('/:id', requireAuth, requireRole('ADMIN'), validate(updateProductSchema), updateProduct);

export default router;
