import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { upload } from '../middlewares/upload.middleware';
import {
    createUser,
    getUsers,
    getUser,
    updateUser,
    deleteUser,
    changeUserRole,
} from '../controller/admin.controller';
import { validate } from '../middlewares/zod.middleware';
import { createUserDTO, updateRoleDTO } from '../dtos/auth.dto';

// Import admin module routes
import categoryRoutes from './admin/category.route';
import productRoutes from './admin/product.route';
import orderRoutes from './admin/order.route';

const router = Router();

// Protect all routes with auth and admin middleware
router.use(authMiddleware, adminMiddleware);

// User Management Routes
router.post('/users', upload.single('profilePicture'), validate(createUserDTO), createUser);
router.get('/users', getUsers);
router.get('/users/:id', getUser);
router.put('/users/:id', upload.single('profilePicture'), updateUser);
router.patch('/users/:id/role', validate(updateRoleDTO), changeUserRole);
router.delete('/users/:id', deleteUser);

// Admin Module Routes
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);

export default router;
