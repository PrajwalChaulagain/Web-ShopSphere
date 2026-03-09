import mongoose from 'mongoose';
import { UserModel } from '../models/user.model';

export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI or MONGODB_URI environment variable is not set');
  }
  await mongoose.connect(mongoUri);
  console.log('Database connected');

  // Drop the old phoneNumber index if it exists
  try {
    await UserModel.collection.dropIndex('phoneNumber_1');
    console.log('Dropped old phoneNumber index');
  } catch (error: any) {
    // Index doesn't exist, which is fine
    if (error.code !== 27) {
      console.log('phoneNumber index drop info:', error.message);
    }
  }

  // Rebuild indexes to ensure sparse index is created
  try {
    await UserModel.collection.dropIndexes();
    await UserModel.syncIndexes();
    console.log('Indexes rebuilt');
  } catch (error: any) {
    console.log('Index rebuild info:', error.message);
  }
};
