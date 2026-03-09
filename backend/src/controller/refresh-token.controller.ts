import { Request, Response } from 'express';
import { verifyRefreshToken, generateToken } from '../lib/jwt';
import { findUserById } from '../repositories/user.repository';
import { ApiError } from '../exceptions/api.error';

export const refreshTokenController = async (req: Request, res: Response) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            throw new ApiError('Refresh token is required', 400);
        }

        // Verify refresh token
        let decoded: any;
        try {
            decoded = verifyRefreshToken(refreshToken);
        } catch (error) {
            throw new ApiError('Invalid or expired refresh token', 401);
        }

        // Find user and verify refresh token matches
        const user = await findUserById(decoded.id);

        if (!user) {
            throw new ApiError('User not found', 404);
        }

        if (user.refreshToken !== refreshToken) {
            throw new ApiError('Invalid refresh token', 401);
        }

        // Generate new access token
        const newAccessToken = generateToken({
            id: user._id,
            role: user.role,
        });

        // Return new access token
        res.status(200).json({
            success: true,
            message: 'Token refreshed successfully',
            data: {
                token: newAccessToken,
            },
        });
    } catch (error: any) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Token refresh failed',
        });
    }
};
