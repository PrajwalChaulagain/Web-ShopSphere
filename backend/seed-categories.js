require('dotenv').config();
const mongoose = require('mongoose');

const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

if (!mongoUri) {
  console.error('MONGO_URI or MONGODB_URI not set in .env');
  process.exit(1);
}

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  description: String,
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Category = mongoose.model('Category', categorySchema);

const categories = [
  { name: 'Men', slug: 'men', description: 'Men\'s ethnic and traditional wear', isActive: true },
  { name: 'Women', slug: 'women', description: 'Women\'s ethnic and traditional wear', isActive: true },
  { name: 'Kids', slug: 'kids', description: 'Kids\' ethnic and traditional wear', isActive: true }
];

async function seedCategories() {
  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    // Clear existing categories
    await Category.deleteMany({});
    console.log('Cleared existing categories');

    // Insert categories
    const created = await Category.insertMany(categories);
    console.log(`Successfully created ${created.length} categories:`);
    created.forEach(cat => {
      console.log(`  - ${cat.name}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('Error seeding categories:', error);
    process.exit(1);
  }
}

seedCategories();
