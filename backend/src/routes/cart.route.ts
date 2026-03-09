import { Router } from 'express';
import {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
} from '../controller/cart.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/zod.middleware';
import { addToCartDTO, updateCartItemDTO } from '../dtos/order.dto';

const router = Router();

router.use(authMiddleware);

router.get('/', getCart);
// match frontend/cartApi expectations
router.post('/', validate(addToCartDTO), addToCart);
router.put('/:productId', validate(updateCartItemDTO), updateCartItem);
router.delete('/:productId', removeFromCart);

export default router;
