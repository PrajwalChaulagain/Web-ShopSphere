import { Schema, model } from 'mongoose';
import { IOrder, OrderStatus, PaymentStatus, PaymentMethod } from '../types/order.type';

const orderItemSchema = new Schema({
    product: {
        type: Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
    },
    price: {
        type: Number,
        required: true,
    },
});

const orderSchema = new Schema<IOrder>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        items: [orderItemSchema],
        shippingAddress: {
            fullName: { type: String, required: true },
            address: { type: String, required: true },
            city: { type: String, required: true },
            state: { type: String, required: true },
            phoneNumber: { type: String, required: true },
            email: { type: String, required: false },
        },
        paymentMethod: {
            type: String,
            enum: Object.values(PaymentMethod),
            default: PaymentMethod.ESEWA,
        },
        paymentStatus: {
            type: String,
            enum: Object.values(PaymentStatus),
            default: PaymentStatus.PENDING,
        },
        orderStatus: {
            type: String,
            enum: Object.values(OrderStatus),
            default: OrderStatus.PENDING,
        },
        totalAmount: {
            type: Number,
            required: true,
        },
        loyaltyPointsUsed: {
            type: Number,
            default: 0,
        },
        loyaltyPointsEarned: {
            type: Number,
            default: 0,
        },
        loyaltyDiscountPercent: {
            type: Number,
            default: 0,
        },
        loyaltyDiscountAmount: {
            type: Number,
            default: 0,
        },
        loyaltyPointsAwarded: {
            type: Boolean,
            default: false,
        },
        fulfillmentReserved: {
            type: Boolean,
            default: false,
        },
        esewaTransactionId: {
            type: String,
        },
    },
    { timestamps: true }
);

export const OrderModel = model<IOrder>('Order', orderSchema);
