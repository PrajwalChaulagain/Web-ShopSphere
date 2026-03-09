import { z } from 'zod';

export const createCategoryDTO = z.object({
    body: z.object({
        name: z.string().min(2, 'Name must be at least 2 characters'),
        description: z.string().optional(),
        isActive: z.boolean().optional(),
    }),
});

export const updateCategoryDTO = z.object({
    body: z.object({
        name: z.string().min(2, 'Name must be at least 2 characters').optional(),
        description: z.string().optional(),
        isActive: z.boolean().optional(),
    }),
});
