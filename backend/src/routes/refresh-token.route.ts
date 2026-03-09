import { Router } from 'express';
import { refreshTokenController } from '../controller/refresh-token.controller';

const router = Router();

/**
 * POST /api/auth/refresh
 * Refresh access token using a valid refresh token
 * Body: { refreshToken: string }
 * Returns: { token: string }
 */
router.post('/refresh', refreshTokenController);

export default router;
