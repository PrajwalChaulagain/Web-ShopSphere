import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from '../src/config/db';
import { UserModel } from '../src/models/user.model';
import { hashPassword } from '../src/utils/hash.util';

const createDummyUsers = async () => {
  await connectDB();

  const existingCount = await UserModel.countDocuments();
  console.log(`Existing users in DB: ${existingCount}`);

  const targetCount = 20;
  const toCreate = Math.max(0, targetCount - existingCount);
  if (toCreate === 0) {
    console.log('No users to create — already have 20 or more users.');
    process.exit(0);
  }

  const users = [] as any[];
  const defaultPassword = 'Password123!';
  const hashed = await hashPassword(defaultPassword);

  for (let i = 1; i <= toCreate; i++) {
    const idx = existingCount + i;
    users.push({
      name: `Dummy User ${idx}`,
      email: `dummy${idx}@example.com`,
      password: hashed,
      role: 'user',
      phoneNumber: `+100000000${(100 + idx).toString().slice(-3)}`,
    });
  }

  try {
    const res = await UserModel.insertMany(users, { ordered: false });
    console.log(`Inserted ${res.length} dummy users. Example email: ${users[0].email}`);
  } catch (err: any) {
    console.error('Error inserting dummy users:', err.message || err);
  } finally {
    process.exit(0);
  }
};

createDummyUsers().catch((err) => {
  console.error('Seed script error:', err);
  process.exit(1);
});
