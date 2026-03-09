import { Router } from 'express';
import {
    createCategory,
    getCategories,
    getCategoryBySlug,
    updateCategory,
    deleteCategory,
} from '../controller/category.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { validate } from '../middlewares/zod.middleware';
import { createCategoryDTO, updateCategoryDTO } from '../dtos/category.dto';

const router = Router();

// Public routes
router.get('/', getCategories);
router.get('/:slug', getCategoryBySlug);

// Admin routes
router.post('/', authMiddleware, adminMiddleware, validate(createCategoryDTO), createCategory);
router.put('/:id', authMiddleware, adminMiddleware, validate(updateCategoryDTO), updateCategory);
router.delete('/:id', authMiddleware, adminMiddleware, deleteCategory);

export default router;
