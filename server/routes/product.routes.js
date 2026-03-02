import { Router } from 'express';
import {
  getProducts,
  getProductById,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
  deleteProductImage,
  toggleAvailability,
} from '../controllers/product.controller.js';
import { authenticate, isOwner } from '../middleware/auth.js';
import { validate, productSchema, productUpdateSchema } from '../middleware/validate.js';
import { upload } from '../config/multer.js';

const router = Router();

// Public routes
router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/:id', getProductById);

// Owner-only routes
router.post(
  '/',
  authenticate,
  isOwner,
  upload.array('images', 5),
  validate(productSchema),
  createProduct
);

router.put(
  '/:id',
  authenticate,
  isOwner,
  upload.array('images', 5),
  validate(productUpdateSchema),
  updateProduct
);

router.delete('/:id', authenticate, isOwner, deleteProduct);
router.delete('/:id/images/:imageId', authenticate, isOwner, deleteProductImage);
router.patch('/:id/availability', authenticate, isOwner, toggleAvailability);

export default router;