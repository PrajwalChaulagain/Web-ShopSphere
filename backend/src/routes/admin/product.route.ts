import { Router } from 'express';
import {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
} from '../../controller/product.controller';
import { productUpload } from '../../middlewares/product-upload.middleware';
import { validate } from '../../middlewares/zod.middleware';
import { createProductDTO, updateProductDTO } from '../../dtos/product.dto';

const router = Router();

// All routes here are already protected by authMiddleware + adminMiddleware

router.post('/', productUpload.array('images', 5), validate(createProductDTO), createProduct);
router.get('/', getProducts);
router.get('/:id', getProductById);
router.put('/:id', productUpload.array('images', 5), validate(updateProductDTO), updateProduct);
router.delete('/:id', deleteProduct);

export default router;
