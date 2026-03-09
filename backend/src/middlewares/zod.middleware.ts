import { ZodObject, ZodRawShape } from 'zod';
import { Request, Response, NextFunction } from 'express';

export const validate =
  (schema: ZodObject<ZodRawShape>) =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse({ body: req.body });
      next();
    } catch (err: any) {
        const errors = err.errors || [];
        const message = errors.map((e: any) => e.message).join(', ') || 'Invalid request';
        res.status(400).json({ message, errors });
    }
  };
