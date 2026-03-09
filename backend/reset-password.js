const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/shopsphere')
    .then(async () => {
        console.log('Connected to MongoDB');

        // Define User model
        const UserSchema = new mongoose.Schema({
            name: String,
            email: String,
            password: String,
            role: String,
            phoneNumber: String,
            profilePicture: String,
            refreshToken: String
        }, { timestamps: true });

        const User = mongoose.model('User', UserSchema);

        // Find and update user
        const email = 'bibek@gmail.com';
        const newPassword = 'bibek123'; // New password

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        const result = await User.updateOne(
            { email },
            { $set: { password: hashedPassword } }
        );

        if (result.modifiedCount > 0) {
            console.log(`✅ Password updated successfully for ${email}`);
            console.log(`🔑 New password: ${newPassword}`);
        } else {
            console.log(`❌ No user found with email: ${email}`);
        }

        await mongoose.connection.close();
        process.exit(0);
    })
    .catch(err => {
        console.error('❌ Error:', err);
        process.exit(1);
    });
