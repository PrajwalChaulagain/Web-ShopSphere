import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { UserModel } from '../models/user.model';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const createAdminUser = async () => {
    try {
        // Connect to MongoDB
        const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shopsphere';
        await mongoose.connect(mongoUri);
        console.log('✅ Connected to MongoDB');

        // Admin credentials
        const adminEmail = 'admin@shopsphere.com';
        const adminPassword = 'Admin@123';
        const adminName = 'Admin User';

        // Check if admin already exists
        const existingAdmin = await UserModel.findOne({ email: adminEmail });

        if (existingAdmin) {
            console.log('⚠️  Admin user already exists!');
            console.log('📧 Email:', adminEmail);
            console.log('🔑 Password: Admin@123');
            console.log('👤 Current Role:', existingAdmin.role);

            // Update role to admin if not already
            if (existingAdmin.role !== 'admin') {
                existingAdmin.role = 'admin';
                await existingAdmin.save();
                console.log('✅ Updated role to admin');
            }
        } else {
            // Create new admin user
            const hashedPassword = await bcrypt.hash(adminPassword, 10);

            const admin = new UserModel({
                name: adminName,
                email: adminEmail,
                password: hashedPassword,
                role: 'admin',
                phoneNumber: '+1234567890',
            });

            await admin.save();
            console.log('✅ Admin user created successfully!');
            console.log('');
            console.log('=================================');
            console.log('📧 Email: admin@shopsphere.com');
            console.log('🔑 Password: Admin@123');
            console.log('👤 Role: admin');
            console.log('=================================');
        }

        await mongoose.disconnect();
        console.log('✅ Disconnected from MongoDB');
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

createAdminUser();
