import { Router } from 'express';
import { register, login, logout, updateUser, forgotPassword, resetPassword } from '../controller/auth.controller';
import { refreshTokenController } from '../controller/refresh-token.controller';
import { validate } from '../middlewares/zod.middleware';
import { registerDTO, loginDTO } from '../dtos/auth.dto';
import { upload } from '../middlewares/upload.middleware';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.post('/register', validate(registerDTO), register);
router.post('/login', validate(loginDTO), login);
router.post('/logout', logout);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/refresh', refreshTokenController);
router.put('/:id', authMiddleware, upload.single('profilePicture'), updateUser);

export default router;
