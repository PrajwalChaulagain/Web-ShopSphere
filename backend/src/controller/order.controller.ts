import { Request, Response, NextFunction } from 'express';
import { OrderModel } from '../models/order.model';
import { ProductModel } from '../models/product.model';
import { CartModel } from '../models/cart.model';
import { UserModel } from '../models/user.model';
import { ApiError } from '../exceptions/api.error';
import { OrderStatus, PaymentStatus, PaymentMethod } from '../types/order.type';
import { sendOrderConfirmationEmail } from '../services/email.service';

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { shippingAddress, paymentMethod, pointsToRedeem = 0 } = req.body;
        const finalPaymentMethod = paymentMethod || PaymentMethod.ESEWA;

        const cart = await CartModel.findOne({ user: req.user.id }).populate('items.product');
        if (!cart || cart.items.length === 0) {
            throw new ApiError('Cart is empty', 400);
        }

        const user = await UserModel.findById(req.user.id);
        if (!user) {
            throw new ApiError('User not found', 404);
        }

        const currentLoyaltyPoints = Math.max(0, user.loyaltyPoints || 0);
        const requestedPoints = Math.max(0, Number(pointsToRedeem) || 0);
        const maxRedeemablePoints = Math.floor(currentLoyaltyPoints / 100) * 100;
        const loyaltyPointsUsed = Math.min(requestedPoints, maxRedeemablePoints);
        const rawDiscountPercent = Math.floor(loyaltyPointsUsed / 100) * 10;
        const loyaltyDiscountPercent = Math.min(Math.max(rawDiscountPercent, 0), 100);
        const loyaltyDiscountAmount = Number(((cart.totalPrice * loyaltyDiscountPercent) / 100).toFixed(2));
        const discountedTotal = Number(Math.max(0, cart.totalPrice - loyaltyDiscountAmount).toFixed(2));
        const loyaltyPointsEarned = Math.floor(discountedTotal / 100);

        // Check stock for all items
        for (const item of cart.items) {
            const product = item.product as any;
            if (!product) {
                throw new ApiError('One or more items in your cart are no longer available', 400);
            }
            if (product.stock < item.quantity) {
                throw new ApiError(`Not enough stock for ${product.name}`, 400);
            }
        }

        // Create Order
        const orderItems = cart.items.map(item => ({
            product: item.product._id,
            quantity: item.quantity,
            price: item.price,
        }));

        const order = await OrderModel.create([{
            user: req.user.id,
            items: orderItems,
            shippingAddress,
            paymentMethod: finalPaymentMethod,
            paymentStatus: PaymentStatus.PENDING,
            orderStatus: OrderStatus.PENDING,
            totalAmount: discountedTotal,
            loyaltyPointsUsed,
            loyaltyPointsEarned,
            loyaltyDiscountPercent,
            loyaltyDiscountAmount,
            loyaltyPointsAwarded: finalPaymentMethod === PaymentMethod.COD,
            fulfillmentReserved: finalPaymentMethod === PaymentMethod.COD,
        }]);

        if (loyaltyPointsUsed > 0) {
            user.loyaltyPoints = currentLoyaltyPoints - loyaltyPointsUsed;
        }

        if (finalPaymentMethod === PaymentMethod.COD) {
            user.loyaltyPoints = (user.loyaltyPoints || 0) + loyaltyPointsEarned;
        }

        await user.save();

        if (finalPaymentMethod === PaymentMethod.COD) {
            // Decrease Stock for COD (for eSewa this is deferred until payment verification)
            for (const item of cart.items) {
                const product = item.product as any;
                await ProductModel.findByIdAndUpdate(
                    product._id,
                    { $inc: { stock: -item.quantity } }
                );
            }

            // Clear Cart for COD (for eSewa this is deferred until payment verification)
            await CartModel.findOneAndUpdate(
                { user: req.user.id },
                { items: [], totalPrice: 0 }
            );
        }

        // Send order confirmation email (non-blocking)
        if (finalPaymentMethod === PaymentMethod.COD) {
            try {
                const createdOrder = order[0];
                if (createdOrder) {
                    const populatedOrder = await OrderModel.findById(createdOrder._id).populate('items.product');
                    if (populatedOrder) {
                        const emailAddress = shippingAddress?.email || user?.email;
                        if (!emailAddress) {
                            console.warn('Order confirmation email skipped: missing recipient email');
                        } else {
                            await sendOrderConfirmationEmail(emailAddress, user?.name || shippingAddress?.fullName || 'Customer', {
                            _id: populatedOrder._id.toString(),
                            items: populatedOrder.items.map((item: any) => ({
                                product: item.product,
                                quantity: item.quantity,
                                price: item.price,
                            })),
                            totalAmount: populatedOrder.totalAmount,
                            paymentMethod: populatedOrder.paymentMethod || finalPaymentMethod || 'esewa',
                            shippingAddress: populatedOrder.shippingAddress,
                            });
                        }
                    }
                }
            } catch (emailError) {
                console.error('Error preparing order email:', emailError);
            }
        }

        res.status(201).json({
            success: true,
            data: order[0],
            loyalty: {
                pointsEarned: finalPaymentMethod === PaymentMethod.COD ? loyaltyPointsEarned : 0,
                pointsUsed: loyaltyPointsUsed,
                discountPercent: loyaltyDiscountPercent,
                discountAmount: loyaltyDiscountAmount,
                currentBalance: user.loyaltyPoints || 0,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getMyOrders = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const orders = await OrderModel.find({
            user: req.user.id,
            $or: [
                { paymentMethod: PaymentMethod.COD },
                { paymentStatus: PaymentStatus.COMPLETED },
            ],
        })
            .populate('items.product')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: orders,
        });
    } catch (error) {
        next(error);
    }
};

export const getAllOrders = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const orders = await OrderModel.find()
            .populate('user', 'name email')
            .populate('items.product')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: orders,
        });
    } catch (error) {
        next(error);
    }
};

export const updateOrderStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { status } = req.body;
        const order = await OrderModel.findByIdAndUpdate(
            req.params.id,
            { orderStatus: status },
            { new: true, runValidators: true }
        );

        if (!order) {
            throw new ApiError('Order not found', 404);
        }

        res.status(200).json({
            success: true,
            data: order,
        });
    } catch (error) {
        next(error);
    }
};
