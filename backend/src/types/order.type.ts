import { Document, Types } from 'mongoose';

export enum OrderStatus {
    PENDING = 'Pending',
    PROCESSING = 'Processing',
    SHIPPED = 'Shipped',
    DELIVERED = 'Delivered',
    CANCELLED = 'Cancelled',
}

export enum PaymentStatus {
    PENDING = 'Pending',
    COMPLETED = 'Completed',
    FAILED = 'Failed',
    REFUNDED = 'Refunded',
}

export enum PaymentMethod {
    ESEWA = 'esewa',
    COD = 'cod',
}

export interface IOrderItem {
    product: Types.ObjectId;
    quantity: number;
    price: number;
}

export interface IOrder extends Document {
    user: Types.ObjectId;
    items: IOrderItem[];
    shippingAddress: {
        fullName: string;
        address: string;
        city: string;
        state: string;
        phoneNumber: string;
        email?: string;
    };
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    orderStatus: OrderStatus;
    totalAmount: number;
    loyaltyPointsUsed?: number;
    loyaltyPointsEarned?: number;
    loyaltyDiscountPercent?: number;
    loyaltyDiscountAmount?: number;
    loyaltyPointsAwarded?: boolean;
    fulfillmentReserved?: boolean;
    esewaTransactionId?: string;
    createdAt: Date;
    updatedAt: Date;
}
