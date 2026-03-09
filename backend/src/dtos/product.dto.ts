import { z } from 'zod';

export const createProductDTO = z.object({
    body: z.object({
        name: z.string().min(2, 'Name must be at least 2 characters'),
        description: z.string().min(1, 'Description is required'),
        price: z.coerce.number().min(0, 'Price must be at least 0'),
        stock: z.coerce.number().int().min(0, 'Stock must be at least 0'),
        quantity: z.coerce.number().int().min(0, 'Quantity must be at least 0').optional(),
        category: z.string().min(1, 'Category is required'),
        gender: z.enum(['men', 'women', 'kids', 'unisex']).optional().default('unisex'),
        isFeatured: z.preprocess((val) => val === 'true' || val === true, z.boolean()).optional().default(false),
        images: z.array(z.string()).optional(),
    }),
});

export const updateProductDTO = z.object({
    body: z.object({
        name: z.string().min(2).optional(),
        description: z.string().min(1).optional(),
        price: z.coerce.number().min(0, 'Price must be at least 0').optional(),
        stock: z.coerce.number().int().min(0, 'Stock must be at least 0').optional(),
        quantity: z.coerce.number().int().min(0, 'Quantity must be at least 0').optional(),
        category: z.string().min(1, 'Category is required').optional(),
        gender: z.enum(['men', 'women', 'kids', 'unisex']).optional(),
        isFeatured: z.preprocess((val) => val === 'true' || val === true, z.boolean()).optional(),
        images: z.array(z.string()).optional(),
        _keepImages: z.string().optional(),
    }),
});
