import mongoose, { Schema, Document } from 'mongoose';

export interface IReport extends Document {
  user: mongoose.Types.ObjectId;
  title: string;
  description: string;
  status: 'pending' | 'reviewed' | 'resolved';
  createdAt: Date;
  updatedAt: Date;
}

const reportSchema = new Schema<IReport>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: ['pending', 'reviewed', 'resolved'], default: 'pending' },
  },
  { timestamps: true }
);

export const ReportModel = mongoose.model<IReport>('Report', reportSchema);
