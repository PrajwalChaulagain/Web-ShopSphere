import { z } from 'zod';

export const addToCartDTO = z.object({
    body: z.object({
        productId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product ID'),
        quantity: z.number().int().min(1, 'Quantity must be at least 1'),
    }),
});

export const updateCartItemDTO = z.object({
    body: z.object({
        quantity: z.number().int().min(1, 'Quantity must be at least 1'),
    }),
});

export const createOrderDTO = z.object({
    body: z.object({
        shippingAddress: z.object({
            fullName: z.string().min(2),
            address: z.string().min(5),
            city: z.string().min(2),
            state: z.string().min(2),
            phoneNumber: z.string().min(7),
        }).optional(),
        paymentMethod: z.enum(['esewa', 'cod']).optional().default('esewa'),
        pointsToRedeem: z.number().int().min(0).optional().default(0),
    }),
});

export const updateOrderStatusDTO = z.object({
    body: z.object({
        status: z.enum(['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']),
    }),
});
