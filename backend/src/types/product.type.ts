import { Document, Types } from 'mongoose';

export interface IProduct extends Document {
    name: string;
    description: string;
    price: number;
    stock: number;
    images: string[];
    category: Types.ObjectId;
    gender: 'men' | 'women' | 'kids' | 'unisex';
    isFeatured: boolean;
    createdAt: Date;
    updatedAt: Date;
}
