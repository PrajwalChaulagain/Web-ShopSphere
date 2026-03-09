import dotenv from 'dotenv';
dotenv.config({ path: '.env.test' });

import mongoose from 'mongoose';

// Close connection after all tests
afterAll(async () => {
  await mongoose.disconnect();
});

// Setup timeout for long operations
jest.setTimeout(10000);
