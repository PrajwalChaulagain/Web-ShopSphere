import { Request, Response, NextFunction } from 'express';
import { CategoryModel } from '../models/category.model';
import { ApiError } from '../exceptions/api.error';

const slugify = (text: string) => {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')     // Replace spaces with -
        .replace(/[^\w-]+/g, '')  // Remove all non-word chars
        .replace(/--+/g, '-');    // Replace multiple - with single -
};

export const createCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, description, isActive } = req.body;
        const slug = slugify(name);

        const existingCategory = await CategoryModel.findOne({ slug });
        if (existingCategory) {
            throw new ApiError('Category with this name already exists', 400);
        }

        const category = await CategoryModel.create({
            name,
            slug,
            description,
            isActive,
        });

        res.status(201).json({
            success: true,
            data: category,
        });
    } catch (error) {
        next(error);
    }
};

export const getCategories = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const categories = await CategoryModel.find();
        res.status(200).json({
            success: true,
            data: categories,
        });
    } catch (error) {
        next(error);
    }
};

export const getCategoryBySlug = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const category = await CategoryModel.findOne({ slug: req.params.slug });
        if (!category) {
            throw new ApiError('Category not found', 404);
        }
        res.status(200).json({
            success: true,
            data: category,
        });
    } catch (error) {
        next(error);
    }
};

export const updateCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, description, isActive } = req.body;
        const updateData: any = { description, isActive };

        if (name) {
            updateData.name = name;
            updateData.slug = slugify(name);
        }

        const category = await CategoryModel.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!category) {
            throw new ApiError('Category not found', 404);
        }

        res.status(200).json({
            success: true,
            data: category,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const category = await CategoryModel.findByIdAndDelete(req.params.id);
        if (!category) {
            throw new ApiError('Category not found', 404);
        }
        res.status(200).json({
            success: true,
            message: 'Category deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};
