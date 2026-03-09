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

        // Find user
        const user = await User.findOne({ email: 'bibek@gmail.com' });

        if (!user) {
            console.log('❌ User not found with email: bibek@gmail.com');
            console.log('\n📝 Creating test user...');

            // Create a test user
            const hashedPassword = await bcrypt.hash('password123', 10);
            const newUser = await User.create({
                name: 'Bibek Test',
                email: 'bibek@gmail.com',
                password: hashedPassword,
                role: 'user'
            });

            console.log('✅ Test user created:', {
                email: newUser.email,
                name: newUser.name,
                role: newUser.role
            });
            console.log('🔑 Use password: password123');
        } else {
            console.log('✅ User found:', {
                email: user.email,
                name: user.name,
                role: user.role,
                hasPassword: !!user.password
            });

            // Test password
            const testPassword = 'password123';
            const isMatch = await bcrypt.compare(testPassword, user.password);
            console.log(`\n🔐 Password "${testPassword}" matches: ${isMatch}`);
        }

        await mongoose.connection.close();
        process.exit(0);
    })
    .catch(err => {
        console.error('❌ Error:', err);
        process.exit(1);
    });
