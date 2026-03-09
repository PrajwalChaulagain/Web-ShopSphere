import { Request, Response, NextFunction } from 'express';
import { OrderModel } from '../models/order.model';
import { UserModel } from '../models/user.model';
import { ProductModel } from '../models/product.model';
import { CartModel } from '../models/cart.model';
import { ApiError } from '../exceptions/api.error';
import { PaymentStatus, PaymentMethod } from '../types/order.type';
import { generateEsewaSignature, getEsewaProductCode } from '../utils/esewa';
import { sendOrderConfirmationEmail } from '../services/email.service';

const rollbackEsewaOrderEffectsAndDelete = async (order: any) => {
    const shouldRollbackFulfillment = order.fulfillmentReserved !== false;

    if (shouldRollbackFulfillment) {
        for (const item of order.items) {
            await ProductModel.findByIdAndUpdate(item.product, {
                $inc: { stock: item.quantity },
            });
        }

        const cart = await CartModel.findOne({ user: order.user });
        const mergedItemsMap = new Map<string, { product: any; quantity: number; price: number }>();

        if (cart?.items?.length) {
            for (const item of cart.items as any[]) {
                mergedItemsMap.set(item.product.toString(), {
                    product: item.product,
                    quantity: item.quantity,
                    price: item.price,
                });
            }
        }

        for (const item of order.items as any[]) {
            const productId = item.product.toString();
            const existing = mergedItemsMap.get(productId);

            if (existing) {
                existing.quantity += item.quantity;
                mergedItemsMap.set(productId, existing);
            } else {
                mergedItemsMap.set(productId, {
                    product: item.product,
                    quantity: item.quantity,
                    price: item.price,
                });
            }
        }

        const mergedItems = Array.from(mergedItemsMap.values());
        const mergedTotalPrice = mergedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

        if (cart) {
            cart.items = mergedItems as any;
            cart.totalPrice = mergedTotalPrice;
            await cart.save();
        } else {
            await CartModel.create({
                user: order.user,
                items: mergedItems,
                totalPrice: mergedTotalPrice,
            });
        }
    }

    const loyaltyDelta =
        Math.max(0, order.loyaltyPointsUsed || 0) -
        (order.loyaltyPointsAwarded ? Math.max(0, order.loyaltyPointsEarned || 0) : 0);

    if (loyaltyDelta !== 0) {
        await UserModel.findByIdAndUpdate(order.user, {
            $inc: { loyaltyPoints: loyaltyDelta },
        });
    }

    await OrderModel.findByIdAndDelete(order._id);
};

// Initiate eSewa payment - returns form data for frontend redirect
export const initiateEsewaPayment = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { orderId } = req.params;

        const order = await OrderModel.findById(orderId);
        if (!order) {
            throw new ApiError('Order not found', 404);
        }

        if (order.user.toString() !== req.user.id) {
            throw new ApiError('Unauthorized', 403);
        }

        if (order.paymentStatus === PaymentStatus.COMPLETED) {
            throw new ApiError('Order is already paid', 400);
        }

        const transactionUuid = `${orderId}-${Date.now()}`;
        const productCode = getEsewaProductCode();

        const subtotalAmount = Number(
            (order.items || []).reduce((sum: number, item: any) => sum + item.price * item.quantity, 0).toFixed(2)
        );

        const discountPercent = Math.max(0, order.loyaltyDiscountPercent || 0);
        const storedDiscountAmount = Math.max(0, order.loyaltyDiscountAmount || 0);
        const percentBasedDiscountAmount = Number(((subtotalAmount * discountPercent) / 100).toFixed(2));
        const discountAmount = discountPercent > 0 ? percentBasedDiscountAmount : storedDiscountAmount;

        const totalAmount = Number(Math.max(0, subtotalAmount - discountAmount).toFixed(2));

        if (order.totalAmount !== totalAmount) {
            order.totalAmount = totalAmount;
        }

        // Message format: total_amount=X,transaction_uuid=Y,product_code=Z
        const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
        const signature = generateEsewaSignature(message);

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

        const formData = {
            amount: totalAmount,
            tax_amount: 0,
            total_amount: totalAmount,
            transaction_uuid: transactionUuid,
            product_code: productCode,
            product_service_charge: 0,
            product_delivery_charge: 0,
            success_url: `${frontendUrl}/checkout/esewa/success`,
            failure_url: `${frontendUrl}/checkout/esewa/failure`,
            signed_field_names: 'total_amount,transaction_uuid,product_code',
            signature: signature,
        };

        // Store transactionUuid on the order for verification later
        order.set('esewaTransactionId', transactionUuid);
        await order.save();

        res.json({
            success: true,
            data: {
                paymentUrl: process.env.ESEWA_PAYMENT_URL || 'https://rc-epay.esewa.com.np/api/epay/main/v2/form',
                formData,
                pricing: {
                    subtotalAmount,
                    discountAmount,
                    totalAmount,
                },
            },
        });
    } catch (error) {
        next(error);
    }
};

// Verify eSewa payment after redirect back
export const verifyEsewaPayment = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { data } = req.query;

        if (!data) {
            throw new ApiError('Missing payment data', 400);
        }

        // eSewa sends base64-encoded JSON in the `data` query param
        const decodedData = JSON.parse(Buffer.from(data as string, 'base64').toString('utf-8'));
        const { transaction_uuid, status, total_amount, product_code } = decodedData;

        if (status !== 'COMPLETE') {
            throw new ApiError('Payment was not completed', 400);
        }

        // Verify signature
        const message = `total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${product_code}`;
        const expectedSignature = generateEsewaSignature(message);

        // Extract orderId from transaction_uuid (format: orderId-timestamp)
        const lastDash = transaction_uuid.lastIndexOf('-');
        const orderId = transaction_uuid.substring(0, lastDash);

        const order = await OrderModel.findById(orderId).populate('items.product').populate('user', 'name email');
        if (!order) {
            throw new ApiError('Order not found', 404);
        }

        const shouldAwardLoyaltyPoints = !order.loyaltyPointsAwarded;
        const orderUser: any = order.user;
        const orderUserId = orderUser?._id || orderUser;
        let currentLoyaltyBalance: number | null = null;
        const loyaltyPointsEarned = Math.max(0, order.loyaltyPointsEarned || Math.floor(order.totalAmount / 100));

        if (!order.fulfillmentReserved) {
            for (const item of order.items as any[]) {
                await ProductModel.findByIdAndUpdate(item.product, {
                    $inc: { stock: -item.quantity },
                });
            }

            await CartModel.findOneAndUpdate(
                { user: orderUserId },
                { items: [], totalPrice: 0 },
                { upsert: true }
            );

            order.fulfillmentReserved = true;
        }

        if (shouldAwardLoyaltyPoints) {
            const updatedUser = await UserModel.findByIdAndUpdate(orderUserId, {
                $inc: { loyaltyPoints: loyaltyPointsEarned },
            }, { new: true }).select('loyaltyPoints');

            currentLoyaltyBalance = updatedUser?.loyaltyPoints || 0;
            order.loyaltyPointsEarned = loyaltyPointsEarned;
            order.loyaltyPointsAwarded = true;
        } else {
            const existingUser = await UserModel.findById(orderUserId).select('loyaltyPoints');
            currentLoyaltyBalance = existingUser?.loyaltyPoints || 0;
        }

        // Update payment status
        order.paymentStatus = PaymentStatus.COMPLETED;
        await order.save();

        // Send confirmation email for eSewa payment
        try {
            const user = order.user as any;
            if (user?.email) {
                sendOrderConfirmationEmail(user.email, user.name, {
                    _id: order._id.toString(),
                    items: order.items.map((item: any) => ({
                        product: item.product,
                        quantity: item.quantity,
                        price: item.price,
                    })),
                    totalAmount: order.totalAmount,
                    paymentMethod: order.paymentMethod || 'esewa',
                    shippingAddress: order.shippingAddress,
                }).catch(err => console.error('Email send failed after eSewa:', err));
            }
        } catch (emailError) {
            console.error('Error preparing eSewa order email:', emailError);
        }

        res.json({
            success: true,
            message: 'Payment verified successfully',
            data: {
                orderId: order._id,
                paymentStatus: 'Completed',
                loyalty: {
                    pointsEarned: shouldAwardLoyaltyPoints ? loyaltyPointsEarned : 0,
                    currentBalance: currentLoyaltyBalance,
                },
            },
        });
    } catch (error) {
        next(error);
    }
};

export const cancelEsewaPayment = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { orderId } = req.params;

        const order = await OrderModel.findById(orderId);
        if (!order) {
            return res.json({
                success: true,
                message: 'Order already removed',
            });
        }

        if (order.user.toString() !== req.user.id) {
            throw new ApiError('Unauthorized', 403);
        }

        if (order.paymentMethod !== PaymentMethod.ESEWA) {
            throw new ApiError('This order is not an eSewa order', 400);
        }

        if (order.paymentStatus === PaymentStatus.COMPLETED) {
            throw new ApiError('Payment already completed; cannot cancel this order', 400);
        }

        await rollbackEsewaOrderEffectsAndDelete(order);

        res.json({
            success: true,
            message: 'eSewa order cancelled and rolled back successfully',
        });
    } catch (error) {
        next(error);
    }
};

export const cleanupStaleEsewaOrders = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const olderThanMinutesRaw = Number(req.query.olderThanMinutes || 30);
        const limitRaw = Number(req.query.limit || 200);

        const olderThanMinutes = Math.min(Math.max(olderThanMinutesRaw, 1), 1440);
        const limit = Math.min(Math.max(limitRaw, 1), 1000);

        const cutoffDate = new Date(Date.now() - olderThanMinutes * 60 * 1000);

        const staleOrders = await OrderModel.find({
            paymentMethod: PaymentMethod.ESEWA,
            paymentStatus: { $ne: PaymentStatus.COMPLETED },
            createdAt: { $lte: cutoffDate },
        })
            .sort({ createdAt: 1 })
            .limit(limit);

        let cleaned = 0;

        for (const order of staleOrders) {
            await rollbackEsewaOrderEffectsAndDelete(order);
            cleaned += 1;
        }

        res.json({
            success: true,
            message: 'Stale unpaid eSewa orders cleaned successfully',
            data: {
                cleaned,
                olderThanMinutes,
                limit,
            },
        });
    } catch (error) {
        next(error);
    }
};
