import { Router } from 'express';
import {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
} from '../controller/product.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { validate } from '../middlewares/zod.middleware';
import { createProductDTO, updateProductDTO } from '../dtos/product.dto';
import { productUpload } from '../middlewares/product-upload.middleware';

const router = Router();

// Public routes
router.get('/', getProducts);
router.get('/:id', getProductById);

// Admin routes - use productUpload.array to handle multiple images
router.post(
    '/',
    authMiddleware,
    adminMiddleware,
    productUpload.array('images', 5), // Allow up to 5 images
    validate(createProductDTO),
    createProduct
);

router.put(
    '/:id',
    authMiddleware,
    adminMiddleware,
    productUpload.array('images', 5), // Allow up to 5 images
    validate(updateProductDTO),
    updateProduct
);

router.delete('/:id', authMiddleware, adminMiddleware, deleteProduct);

// Dev-only debug route to create product without auth (helps reproduce validation issues)
if (process.env.NODE_ENV !== 'production') {
    router.post('/debug-create', productUpload.array('images', 5), validate(createProductDTO), createProduct);
}

export default router;
