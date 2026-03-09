import { Request, Response, NextFunction } from 'express';
import { ReportModel } from '../models/report.model';
import { ApiError } from '../exceptions/api.error';

export const createReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, description } = req.body;

    const report = await ReportModel.create({
      user: req.user.id,
      title,
      description,
    });

    res.status(201).json({
      success: true,
      message: 'Report submitted successfully',
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyReports = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reports = await ReportModel.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, data: reports });
  } catch (error) {
    next(error);
  }
};

export const getAllReports = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reports = await ReportModel.find()
      .populate('user', 'username email')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: reports });
  } catch (error) {
    next(error);
  }
};

export const updateReportStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const report = await ReportModel.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!report) {
      throw new ApiError('Report not found', 404);
    }

    res.json({ success: true, message: 'Report status updated', data: report });
  } catch (error) {
    next(error);
  }
};
