import { Request, Response, NextFunction } from 'express';
import { CartModel } from '../models/cart.model';
import { ProductModel } from '../models/product.model';
import { ApiError } from '../exceptions/api.error';

export const getCart = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user.id;
        let cart = await CartModel.findOne({ user: userId }).populate('items.product');

        if (!cart) {
            cart = await CartModel.create({ user: userId, items: [], totalPrice: 0 });
        }

        res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (error) {
        next(error);
    }
};

export const addToCart = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user.id;
        const { productId, quantity } = req.body;

        const product = await ProductModel.findById(productId);
        if (!product) {
            throw new ApiError('Product not found', 404);
        }

        if (product.stock < quantity) {
            throw new ApiError('Not enough stock', 400);
        }

        let cart = await CartModel.findOne({ user: userId });
        if (!cart) {
            cart = new CartModel({ user: userId, items: [], totalPrice: 0 });
        }

        const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);

        if (itemIndex > -1 && cart.items[itemIndex]) {
            cart.items[itemIndex].quantity += quantity;
            cart.items[itemIndex].price = product.price;
        } else {
            cart.items.push({ product: productId as any, quantity, price: product.price });
        }

        cart.totalPrice = cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);

        await cart.save();
        await cart.populate('items.product');

        res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (error) {
        next(error);
    }
};

export const updateCartItem = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user.id;
        const { productId } = req.params;
        const { quantity } = req.body;

        const cart = await CartModel.findOne({ user: userId });
        if (!cart) {
            throw new ApiError('Cart not found', 404);
        }

        const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);
        if (itemIndex === -1 || !cart.items[itemIndex]) {
            throw new ApiError('Item not found in cart', 404);
        }

        const product = await ProductModel.findById(productId);
        if (product && product.stock < quantity) {
            throw new ApiError('Not enough stock', 400);
        }

        if (cart.items[itemIndex]) {
            cart.items[itemIndex].quantity = quantity;
        }
        cart.totalPrice = cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);

        await cart.save();
        await cart.populate('items.product');

        res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (error) {
        next(error);
    }
};

export const removeFromCart = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user.id;
        const { productId } = req.params;

        const cart = await CartModel.findOne({ user: userId });
        if (!cart) {
            throw new ApiError('Cart not found', 404);
        }

        cart.items = cart.items.filter(item => item.product.toString() !== productId);
        cart.totalPrice = cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);

        await cart.save();
        await cart.populate('items.product');

        res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (error) {
        next(error);
    }
};
