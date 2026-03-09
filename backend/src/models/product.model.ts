import { Schema, model } from 'mongoose';
import { IProduct } from '../types/product.type';

const productSchema = new Schema<IProduct>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
        },
        price: {
            type: Number,
            required: true,
            min: 0,
        },
        stock: {
            type: Number,
            required: true,
            min: 0,
        },
        images: {
            type: [String],
            default: [],
        },
        category: {
            type: Schema.Types.ObjectId,
            ref: 'Category',
            required: true,
        },
        gender: {
            type: String,
            enum: ['men', 'women', 'kids', 'unisex'],
            default: 'unisex',
        },
        isFeatured: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

export const ProductModel = model<IProduct>('Product', productSchema);
