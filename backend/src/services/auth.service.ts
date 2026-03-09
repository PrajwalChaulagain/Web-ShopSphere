import {
  findUserByEmail,
  findUserById,
  createUser,
  updateUser,
} from '../repositories/user.repository';
import { hashPassword, comparePassword } from '../utils/hash.util';
import { generateToken, generateRefreshToken, verifyRefreshToken } from '../lib/jwt';
import { ApiError } from '../exceptions/api.error';
import { sendPasswordResetEmail } from './email.service';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';

export const updateUserService = async (id: string, payload: any, file?: any) => {
  // 1. Check email uniqueness if email is changing
  if (payload && payload.email) {
    const emailCheck = await findUserByEmail(payload.email);
    if (emailCheck && emailCheck._id.toString() !== id) {
      if (file) fs.unlinkSync(file.path);
      throw new ApiError('Email already in use', 400);
    }
  }

  // 2. Fetch current user to handle old file deletion
  const currentUser = await findUserById(id);
  if (!currentUser) {
    if (file) fs.unlinkSync(file.path);
    throw new ApiError('User not found', 404);
  }

  // If updating password
  if (payload.password) {
    payload.password = await hashPassword(payload.password);
  }

  // If updating profile picture
  if (file) {
    if (currentUser.profilePicture) {
      // Extract relative path from URL (assuming /uploads/profiles/...)
      const relativePath = currentUser.profilePicture.startsWith('/')
        ? currentUser.profilePicture.slice(1)
        : currentUser.profilePicture;
      const oldPath = path.join(__dirname, '../../', relativePath);
      if (fs.existsSync(oldPath)) {
        try {
          fs.unlinkSync(oldPath);
        } catch (err) {
          console.error("Failed to delete old profile picture:", err);
        }
      }
    }
    payload.profilePicture = `/uploads/profiles/${file.filename}`;
  }

  return updateUser(id, payload);
};

export const registerUser = async (payload: any) => {
  const emailExists = await findUserByEmail(payload.email);
  if (emailExists) {
    throw new ApiError('Email already exists', 409);
  }

  const hashedPassword = await hashPassword(payload.password);

  return createUser({
    name: payload.name,
    email: payload.email,
    password: hashedPassword,
    role: payload.role || 'user',
  });
};

export const loginUser = async (payload: any) => {
  const user = await findUserByEmail(payload.email);

  if (!user) {
    throw new ApiError('Invalid credentials', 401);
  }

  const isMatch = await comparePassword(payload.password, user.password);
  if (!isMatch) {
    throw new ApiError('Invalid credentials', 401);
  }

  const tokenPayload = {
    id: user._id,
    role: user.role,
  };

  const token = generateToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  // Store refresh token in database
  user.refreshToken = refreshToken;
  await user.save();

  // Return user data without password
  const { password, ...userWithoutPassword } = user.toObject();

  return {
    token,
    refreshToken,
    user: userWithoutPassword,
  };
};

export const forgotPasswordService = async (email: string) => {
  const user = await findUserByEmail(email);

  if (!user) {
    throw new ApiError('User not found', 404);
  }

  // Generate reset token
  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

  // Set token and expiration (1 hour from now)
  user.resetPasswordToken = resetTokenHash;
  user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await user.save();

  // Send email
  await sendPasswordResetEmail(user.email, resetToken, user.name);

  return {
    message: 'Password reset email sent successfully',
  };
};

export const resetPasswordService = async (resetToken: string, newPassword: string) => {
  // Hash the token to compare with stored hash
  const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

  // Find user with valid reset token
  const user = await (require('../models/user.model').UserModel).findOne({
    resetPasswordToken: resetTokenHash,
    resetPasswordExpires: { $gt: new Date() },
  });

  if (!user) {
    throw new ApiError('Reset token is invalid or has expired', 400);
  }

  // Hash new password
  const hashedPassword = await hashPassword(newPassword);

  // Update user password and clear reset token
  user.password = hashedPassword;
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  await user.save();

  return {
    message: 'Password reset successfully',
  };
};
