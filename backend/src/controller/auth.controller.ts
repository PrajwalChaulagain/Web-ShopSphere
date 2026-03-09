import { Request, Response } from 'express';
import { registerUser, loginUser, updateUserService, forgotPasswordService, resetPasswordService } from '../services/auth.service';

export const register = async (req: Request, res: Response) => {
  try {
    const user = await registerUser(req.body);
    res.status(201).json({
      message: 'User registered successfully',
      user,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Registration failed',
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    console.log('Login attempt for:', req.body.email);
    const { token, user } = await loginUser(req.body);

    // Set HTTP-only cookie for JWT token
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(200).json({
      message: 'Login successful',
      data: {
        token,
        user,
      },
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(error.statusCode || 500).json({
      message: error.message || 'Login failed',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    // Clear the HTTP-only cookie
    res.clearCookie('token');

    res.status(200).json({
      message: 'Logout successful',
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Logout failed',
    });
  }
};


export const updateUser = async (req: Request, res: Response) => {
  try {
    const updatedUser = await updateUserService(req.params.id as string, req.body, req.file);
    res.status(200).json({
      message: 'User updated successfully',
      user: updatedUser,
    });
  } catch (error: any) {
    if (req.file && error.message !== 'Email already in use') {
      // fs.unlinkSync(req.file.path); // check if needed
    }
    res.status(error.statusCode || 500).json({
      message: error.message || 'Update failed',
    });
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: 'Email is required',
      });
    }

    const result = await forgotPasswordService(email);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to process forgot password request',
    });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token, newPassword, confirmPassword } = req.body;
    // Debug: log incoming body to help trace missing token issues
    console.log('DEBUG resetPassword body:', req.body);

    if (!token || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: 'Token and passwords are required',
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: 'Passwords do not match',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters long',
      });
    }

    const result = await resetPasswordService(token, newPassword);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to reset password',
    });
  }
};
