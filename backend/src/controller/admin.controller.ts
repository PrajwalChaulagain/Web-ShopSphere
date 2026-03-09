/// <reference path="../types/express.d.ts" />
import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';
import { UserModel } from '../models/user.model';
import { ApiError } from '../exceptions/api.error';

const uploadDir = path.join(__dirname, '../../uploads/profiles');

// Create User
export const createUser = async (req: Request, res: Response) => {
    try {
        const { name, email, password, role, phoneNumber } = req.body;

        const existingUser = await UserModel.findOne({ email });
        if (existingUser) {
            if (req.file) fs.unlinkSync(req.file.path);
            throw new ApiError('User already exists', 400);
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const profilePicture = req.file ? `/uploads/profiles/${req.file.filename}` : undefined;

        const user = await UserModel.create({
            name,
            email,
            password: hashedPassword,
            role: role || 'user',
            phoneNumber,
            profilePicture,
        });

        res.status(201).json({ message: 'User created successfully', data: user });
    } catch (error: any) {
        if (req.file) fs.unlinkSync(req.file.path);
        if (error instanceof ApiError) {
            res.status(error.statusCode).json({ message: error.message });
        } else {
            res.status(500).json({ message: error.message || 'Internal Server Error' });
        }
    }
};

// Get All Users
export const getUsers = async (req: Request, res: Response) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;

        // Convert to numbers
        const pageNum = Math.max(1, parseInt(page as string) || 1);
        const limitNum = Math.min(100, Math.max(1, parseInt(limit as string) || 10));

        // Build search filter
        const searchFilter = search
            ? {
                $or: [
                    { name: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } },
                    { phoneNumber: { $regex: search, $options: 'i' } },
                ],
            }
            : {};

        // Get total count for pagination
        const total = await UserModel.countDocuments(searchFilter);

        // Get paginated results
        const users = await UserModel.find(searchFilter)
            .select('-password')
            .skip((pageNum - 1) * limitNum)
            .limit(limitNum)
            .sort({ createdAt: -1 });

        res.status(200).json({
            data: users,
            pagination: {
                total,
                currentPage: pageNum,
                totalPages: Math.ceil(total / limitNum),
                limit: limitNum,
            },
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message || 'Internal Server Error' });
    }
};

// Get User by ID
export const getUser = async (req: Request, res: Response) => {
    try {
        const user = await UserModel.findById(req.params.id).select('-password');
        if (!user) throw new ApiError('User not found', 404);
        res.status(200).json({ data: user });
    } catch (error: any) {
        if (error instanceof ApiError) {
            res.status(error.statusCode).json({ message: error.message });
        } else {
            res.status(500).json({ message: error.message || 'Internal Server Error' });
        }
    }
};

// Update User
export const updateUser = async (req: Request, res: Response) => {
    try {
        const { name, email, role, phoneNumber } = req.body;
        const userId = req.params.id;

        const user = await UserModel.findById(userId);
        if (!user) {
            if (req.file) fs.unlinkSync(req.file.path);
            throw new ApiError('User not found', 404);
        }

        if (email && email !== user.email) {
            const existingUser = await UserModel.findOne({ email });
            if (existingUser) {
                if (req.file) fs.unlinkSync(req.file.path);
                throw new ApiError('Email already in use', 400);
            }
            user.email = email;
        }

        if (name) user.name = name;
        if (role) user.role = role;
        if (phoneNumber) user.phoneNumber = phoneNumber;

        if (req.file) {
            if (user.profilePicture) {
                const oldPath = path.join(uploadDir, path.basename(user.profilePicture));
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            user.profilePicture = `/uploads/profiles/${req.file.filename}`;
        }

        await user.save();
        res.status(200).json({ message: 'User updated successfully', data: user });
    } catch (error: any) {
        if (req.file) fs.unlinkSync(req.file.path);
        if (error instanceof ApiError) {
            res.status(error.statusCode).json({ message: error.message });
        } else {
            res.status(500).json({ message: error.message || 'Internal Server Error' });
        }
    }
};

// Delete User
export const deleteUser = async (req: Request, res: Response) => {
    try {
        const user = await UserModel.findById(req.params.id);
        if (!user) throw new ApiError('User not found', 404);

        // Prevent admin from deleting themselves
        const currentUserId = req.user.id;
        if (currentUserId && currentUserId === req.params.id) {
            throw new ApiError('You cannot delete your own account', 403);
        }

        if (user.profilePicture) {
            const filePath = path.join(uploadDir, path.basename(user.profilePicture));
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }

        await user.deleteOne();
        res.status(200).json({ message: 'User deleted successfully' });
    } catch (error: any) {
        if (error instanceof ApiError) {
            res.status(error.statusCode).json({ message: error.message });
        } else {
            res.status(500).json({ message: error.message || 'Internal Server Error' });
        }
    }
};

// Change User Role
export const changeUserRole = async (req: Request, res: Response) => {
    try {
        const { role } = req.body;
        const userId = req.params.id;

        // Validate role
        if (!role || !['user', 'admin'].includes(role)) {
            throw new ApiError('Invalid role. Must be "user" or "admin"', 400);
        }

        // Prevent admin from changing their own role
        const currentUserId = req.user.id;
        if (currentUserId && currentUserId === userId) {
            throw new ApiError('You cannot change your own role', 403);
        }

        const user = await UserModel.findById(userId);
        if (!user) throw new ApiError('User not found', 404);

        user.role = role;
        await user.save();

        res.status(200).json({
            message: `User role changed to ${role} successfully`,
            data: user
        });
    } catch (error: any) {
        if (error instanceof ApiError) {
            res.status(error.statusCode).json({ message: error.message });
        } else {
            res.status(500).json({ message: error.message || 'Internal Server Error' });
        }
    }
};
