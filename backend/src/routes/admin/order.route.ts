import { Router } from 'express';
import {
    getAllOrders,
    updateOrderStatus,
} from '../../controller/order.controller';
import { validate } from '../../middlewares/zod.middleware';
import { updateOrderStatusDTO } from '../../dtos/order.dto';

const router = Router();

// All routes here are already protected by authMiddleware + adminMiddleware

router.get('/', getAllOrders);
router.put('/:id/status', validate(updateOrderStatusDTO), updateOrderStatus);

export default router;
