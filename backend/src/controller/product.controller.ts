import { Request, Response, NextFunction } from 'express';
import { ProductModel } from '../models/product.model';
import { ApiError } from '../exceptions/api.error';

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const images: string[] = [];
        
        // Handle uploaded files
        if (req.files && Array.isArray(req.files)) {
            (req.files as Express.Multer.File[]).forEach((file) => {
                images.push(`/uploads/images/${file.filename}`);
            });
        } else if (req.file) {
            images.push(`/uploads/images/${req.file.filename}`);
        }
        
        // Add images to request body if any were uploaded
        const productData = {
            ...req.body,
            images: images.length > 0 ? images : req.body.images || [],
        };

        console.log('[createProduct] Creating product with data:', { name: productData.name, category: productData.category, imageCount: productData.images.length });
        
        const product = await ProductModel.create(productData);
        console.log('[createProduct] Product created successfully:', product._id);
        
        // Populate category for complete response
        const populatedProduct = await product.populate('category', 'name slug');
        console.log('[createProduct] Product populated:', { id: populatedProduct._id, category: populatedProduct.category });
        
        res.status(201).json({
            success: true,
            data: populatedProduct,
        });
    } catch (error: any) {
        console.error('[createProduct] Error:', error.message);
        next(error);
    }
};

export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { category, gender, isFeatured, search, page = 1, limit = 10 } = req.query;
        const query: any = {};

        console.log('[getProducts] incoming query:', { category, gender, isFeatured, search, page, limit, path: req.path, baseUrl: req.baseUrl });

        if (category) query.category = category;
        if (gender) query.gender = gender;
        if (isFeatured) query.isFeatured = isFeatured === 'true';
        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        const skip = (Number(page) - 1) * Number(limit);

        const products = await ProductModel.find(query)
            .populate('category', 'name slug')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit));

        console.log(`[getProducts] found ${products.length} products for path ${req.baseUrl}${req.path}`);

        const total = await ProductModel.countDocuments(query);

        res.status(200).json({
            success: true,
            data: products,
            pagination: {
                total,
                page: Number(page),
                pages: Math.ceil(total / Number(limit)),
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getProductById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const product = await ProductModel.findById(req.params.id).populate('category', 'name slug');
        if (!product) {
            throw new ApiError('Product not found', 404);
        }
        res.status(200).json({
            success: true,
            data: product,
        });
    } catch (error) {
        next(error);
    }
};

export const updateProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const newImages: string[] = [];
        
        // Handle uploaded files
        if (req.files && Array.isArray(req.files)) {
            (req.files as Express.Multer.File[]).forEach((file) => {
                newImages.push(`/uploads/images/${file.filename}`);
            });
        } else if (req.file) {
            newImages.push(`/uploads/images/${req.file.filename}`);
        }

        // Get current product
        const currentProduct = await ProductModel.findById(req.params.id);
        if (!currentProduct) {
            throw new ApiError('Product not found', 404);
        }

        // Build update data
        const updateData: any = { ...req.body };
        
        // Remove the special _keepImages field as it's not part of the schema
        const keepImagesStr = updateData._keepImages;
        delete updateData._keepImages;

        // Handle images
        let finalImages: string[] = [];

        // If images to keep were provided (from edit mode)
        if (keepImagesStr && typeof keepImagesStr === 'string' && keepImagesStr.length > 0) {
            let imagesToKeep = keepImagesStr.split('|').filter((url: string) => url.trim().length > 0);
            
            // Normalize image URLs to relative paths (remove BASE_URL if present)
            imagesToKeep = imagesToKeep.map((url: string) => {
                // Remove http://localhost:5000 or similar BASE_URL if present
                return url.replace(/^https?:\/\/[^\/]+/, '');
            });
            
            finalImages = imagesToKeep;
            console.log('[updateProduct] Images to keep from edit:', finalImages);
        }

        // Add new uploaded images
        if (newImages.length > 0) {
            console.log('[updateProduct] New images uploaded:', newImages);
            finalImages = [...finalImages, ...newImages];
        }

        // If no images provided at all, keep existing ones
        if (finalImages.length === 0) {
            console.log('[updateProduct] No images provided, keeping existing:', currentProduct.images?.length || 0);
            finalImages = currentProduct.images || [];
        }

        updateData.images = finalImages;

        const product = await ProductModel.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );
        if (!product) {
            throw new ApiError('Product not found', 404);
        }
        // Populate category for complete response
        const populatedProduct = await product.populate('category', 'name slug');
        console.log('[updateProduct] Product updated successfully:', populatedProduct._id);
        res.status(200).json({
            success: true,
            data: populatedProduct,
        });
    } catch (error) {
        console.error('[updateProduct] Error:', error);
        next(error);
    }
};

export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const product = await ProductModel.findByIdAndDelete(req.params.id);
        if (!product) {
            throw new ApiError('Product not found', 404);
        }
        res.status(200).json({
            success: true,
            message: 'Product deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};
