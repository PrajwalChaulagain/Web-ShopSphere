import { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import { UserModel } from '../models/user.model';
import { OrderModel } from '../models/order.model';
import { ApiError } from '../exceptions/api.error';
import { PaymentStatus, PaymentMethod } from '../types/order.type';

const UPLOAD_DIR = path.join(__dirname, '../../uploads/profiles');

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export const uploadProfilePicture = async (req: Request, res: Response) => {
  try {
    if (!req.user?.id) {
      throw new ApiError('User not authenticated', 401);
    }

    if (!req.file) {
      throw new ApiError('No file provided', 400);
    }

    // Find user and delete old profile picture if exists
    const user = await UserModel.findById(req.user.id);
    if (!user) {
      // Clean up uploaded file
      fs.unlinkSync(req.file.path);
      throw new ApiError('User not found', 404);
    }

    if (user.profilePicture) {
      const oldFilePath = path.join(UPLOAD_DIR, path.basename(user.profilePicture));
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
    }

    // Save new profile picture path
    const pictureUrl = `/uploads/profiles/${req.file.filename}`;
    user.profilePicture = pictureUrl;
    await user.save();

    const updatedUser = await UserModel.findById(user._id).select('-password');

    res.status(200).json({
      message: 'Profile picture uploaded successfully',
      user: updatedUser,
      profilePicture: pictureUrl,
    });
  } catch (error: any) {
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to upload profile picture',
    });
  }
};

export const getProfilePicture = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const user = await UserModel.findById(userId);
    if (!user) {
      throw new ApiError('User not found', 404);
    }

    if (!user.profilePicture) {
      throw new ApiError('User has no profile picture', 404);
    }

    const filePath = path.join(UPLOAD_DIR, path.basename(user.profilePicture));

    if (!fs.existsSync(filePath)) {
      throw new ApiError('Profile picture file not found', 404);
    }

    res.sendFile(filePath);
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to fetch profile picture',
    });
  }
};

export const getCurrentUserProfile = async (req: Request, res: Response) => {
  try {
    if (!req.user?.id) {
      throw new ApiError('User not authenticated', 401);
    }

    const eligibleOrders = await OrderModel.find({
      user: req.user.id,
      $or: [
        { paymentMethod: PaymentMethod.COD },
        { paymentStatus: PaymentStatus.COMPLETED },
      ],
    }).select('totalAmount loyaltyPointsUsed loyaltyPointsEarned loyaltyPointsAwarded');

    let totalEarnedPoints = 0;
    let totalUsedPoints = 0;

    for (const order of eligibleOrders) {
      const expectedEarnedPoints = Math.max(0, Math.floor((order.totalAmount || 0) / 100));

      const hasMismatch =
        (order.loyaltyPointsEarned || 0) !== expectedEarnedPoints ||
        !order.loyaltyPointsAwarded;

      if (hasMismatch) {
        order.loyaltyPointsEarned = expectedEarnedPoints;
        order.loyaltyPointsAwarded = true;
        await order.save();
      }

      totalEarnedPoints += expectedEarnedPoints;
      totalUsedPoints += Math.max(0, order.loyaltyPointsUsed || 0);
    }

    const reconciledBalance = Math.max(0, totalEarnedPoints - totalUsedPoints);

    await UserModel.findByIdAndUpdate(req.user.id, {
      $set: { loyaltyPoints: reconciledBalance },
    });

    const user = await UserModel.findById(req.user.id).select('-password');
    if (!user) {
      throw new ApiError('User not found', 404);
    }

    res.status(200).json({
      message: 'User profile fetched successfully',
      user,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to fetch user profile',
    });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    if (!req.user?.id) {
      throw new ApiError('User not authenticated', 401);
    }

    const { name, email, phoneNumber, password } = req.body;
    const user = await UserModel.findById(req.user.id);

    if (!user) {
      throw new ApiError('User not found', 404);
    }

    // Check if email is already taken by another user
    if (email && email !== user.email) {
      const existingUser = await UserModel.findOne({ email });
      if (existingUser) {
        throw new ApiError('Email already in use', 400);
      }
      user.email = email;
    }

    if (name) user.name = name;
    if (phoneNumber !== undefined) user.phoneNumber = phoneNumber;

    if (password) {
      user.password = await bcrypt.hash(password, 10);
    }

    await user.save();

    const updatedUser = await UserModel.findById(user._id).select('-password');

    res.status(200).json({
      message: 'Profile updated successfully',
      user: updatedUser,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to update profile',
    });
  }
};

export const deleteProfilePicture = async (req: Request, res: Response) => {
  try {
    if (!req.user?.id) {
      throw new ApiError('User not authenticated', 401);
    }

    const user = await UserModel.findById(req.user.id);
    if (!user) {
      throw new ApiError('User not found', 404);
    }

    if (!user.profilePicture) {
      throw new ApiError('User has no profile picture', 404);
    }

    // Delete file from filesystem
    const filePath = path.join(UPLOAD_DIR, path.basename(user.profilePicture));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Update user record
    user.profilePicture = null as any;
    await user.save();

    res.status(200).json({
      message: 'Profile picture deleted successfully',
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to delete profile picture',
    });
  }
};
