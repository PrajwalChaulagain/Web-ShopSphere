import { Router } from 'express';
import { initiateEsewaPayment, verifyEsewaPayment, cancelEsewaPayment, cleanupStaleEsewaOrders } from '../controller/payment.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';

const router = Router();

// Initiate eSewa payment (requires auth)
router.post('/esewa/initiate/:orderId', authMiddleware, initiateEsewaPayment);

// Verify eSewa payment (called after redirect - no auth needed since eSewa redirects)
router.get('/esewa/verify', verifyEsewaPayment);

// Cancel eSewa order after failed/cancelled payment (requires auth)
router.post('/esewa/cancel/:orderId', authMiddleware, cancelEsewaPayment);

// Cleanup stale unpaid eSewa orders (admin only)
router.post('/esewa/cleanup-stale', authMiddleware, adminMiddleware, cleanupStaleEsewaOrders);

export default router;
