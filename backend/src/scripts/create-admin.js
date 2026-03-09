const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Simple User Schema
const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    role: String,
    phoneNumber: String,
});

const User = mongoose.model('User', userSchema);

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
        const existingAdmin = await User.findOne({ email: adminEmail });

        if (existingAdmin) {
            console.log('\n⚠️  Admin user already exists!');
            console.log('=================================');
            console.log('📧 Email:', adminEmail);
            console.log('🔑 Password: Admin@123');
            console.log('👤 Current Role:', existingAdmin.role);
            console.log('=================================\n');

            // Update role to admin if not already
            if (existingAdmin.role !== 'admin') {
                existingAdmin.role = 'admin';
                await existingAdmin.save();
                console.log('✅ Updated role to admin\n');
            }
        } else {
            // Create new admin user
            const hashedPassword = await bcrypt.hash(adminPassword, 10);

            const admin = new User({
                name: adminName,
                email: adminEmail,
                password: hashedPassword,
                role: 'admin',
                phoneNumber: '+1234567890',
            });

            await admin.save();
            console.log('\n✅ Admin user created successfully!\n');
            console.log('=================================');
            console.log('📧 Email: admin@shopsphere.com');
            console.log('🔑 Password: Admin@123');
            console.log('👤 Role: admin');
            console.log('=================================\n');
        }

        await mongoose.disconnect();
        console.log('✅ Done! You can now login with these credentials.\n');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
};

createAdminUser();
