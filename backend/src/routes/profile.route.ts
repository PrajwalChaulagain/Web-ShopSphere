import express, { Router } from 'express';
import multer, { StorageEngine } from 'multer';
import path from 'path';
import fs from 'fs';
import { authMiddleware } from '../middlewares/auth.middleware';
import {
  uploadProfilePicture,
  getProfilePicture,
  getCurrentUserProfile,
  deleteProfilePicture,
  updateProfile,
} from '../controller/profile.controller';

const router = Router();

import { upload } from '../middlewares/upload.middleware';

// Routes
/**
 * PUT /api/profile
 * Update user profile data (name, email, etc.)
 */
router.put('/', authMiddleware, updateProfile);
/**
 * POST /api/profile/upload
 * Upload a new profile picture (protected)
 * Expected: multipart/form-data with 'profilePicture' field
 */
router.post('/upload', authMiddleware, upload.single('profilePicture'), uploadProfilePicture);

/**
 * PUT /api/profile/update
 * Update profile picture (same as upload, for semantic clarity)
 */
router.put('/update', authMiddleware, upload.single('profilePicture'), uploadProfilePicture);

/**
 * GET /api/profile
 * Get current user's profile (protected)
 * This must come BEFORE /:userId to avoid being caught by the param route
 */
router.get('/', authMiddleware, getCurrentUserProfile);

/**
 * GET /api/profile/me/profile
 * Get current user's profile with all details (protected)
 * Alternative endpoint for clarity
 */
router.get('/me/profile', authMiddleware, getCurrentUserProfile);

/**
 * GET /api/profile/:userId
 * Get user's profile picture
 * Returns the image file
 */
router.get('/:userId', getProfilePicture);

/**
 * DELETE /api/profile/delete
 * Delete current user's profile picture (protected)
 */
router.delete('/delete', authMiddleware, deleteProfilePicture);

export default router;

