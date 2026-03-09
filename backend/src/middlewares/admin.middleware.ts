import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../exceptions/api.error';

export const adminMiddleware = (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = (req as any).user;
        if (!user || user.role !== 'admin') {
            throw new ApiError('Access denied. Admin resources only.', 403);
        }
        next();
    } catch (error: any) {
        if (error instanceof ApiError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        res.status(500).json({ message: 'Internal Server Error' });
    }
};
