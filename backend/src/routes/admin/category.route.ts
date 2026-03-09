import { Router } from 'express';
import {
    createCategory,
    getCategories,
    getCategoryBySlug,
    updateCategory,
    deleteCategory,
} from '../../controller/category.controller';
import { validate } from '../../middlewares/zod.middleware';
import { createCategoryDTO, updateCategoryDTO } from '../../dtos/category.dto';
import { CategoryModel } from '../../models/category.model';

const router = Router();

// All routes here are already protected by authMiddleware + adminMiddleware
// (applied in main admin router)

// Seed default categories
router.post('/seed/defaults', async (req, res) => {
    try {
        const defaultCategories = [
            { name: 'Shoes', slug: 'shoes', description: 'Footwear and shoes' },
            { name: 'Clothing', slug: 'clothing', description: 'Apparel and clothing items' },
        ];

        for (const cat of defaultCategories) {
            const exists = await CategoryModel.findOne({ slug: cat.slug });
            if (!exists) {
                await CategoryModel.create(cat);
            }
        }

        const allCategories = await CategoryModel.find();
        res.json({ success: true, message: 'Default categories seeded', data: allCategories });
    } catch (error: any) {
        res.status(500).json({ message: error.message || 'Failed to seed categories' });
    }
});

router.post('/', validate(createCategoryDTO), createCategory);
router.get('/', getCategories);
router.get('/:slug', getCategoryBySlug);
router.put('/:id', validate(updateCategoryDTO), updateCategory);
router.delete('/:id', deleteCategory);

export default router;
