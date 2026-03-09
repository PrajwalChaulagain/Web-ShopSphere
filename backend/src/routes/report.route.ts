import { Router } from 'express';
import { createReport, getMyReports, getAllReports, updateReportStatus } from '../controller/report.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { validate } from '../middlewares/zod.middleware';
import { createReportDTO } from '../dtos/report.dto';

const router = Router();

router.use(authMiddleware);

// User routes
router.post('/', validate(createReportDTO), createReport);
router.get('/my', getMyReports);

// Admin routes
router.get('/', adminMiddleware, getAllReports);
router.patch('/:id/status', adminMiddleware, updateReportStatus);

export default router;
