import { Router } from 'express';
import {
    createOrder,
    getMyOrders,
    getAllOrders,
    updateOrderStatus,
} from '../controller/order.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { validate } from '../middlewares/zod.middleware';
import { createOrderDTO, updateOrderStatusDTO } from '../dtos/order.dto';

const router = Router();

router.use(authMiddleware);

// User routes
router.post('/', validate(createOrderDTO), createOrder);
router.get('/my', getMyOrders);

// Admin routes
router.get('/', adminMiddleware, getAllOrders);
router.put('/:id/status', adminMiddleware, validate(updateOrderStatusDTO), updateOrderStatus);

export default router;
