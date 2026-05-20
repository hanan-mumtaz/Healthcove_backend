require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Review = require('../models/review');
const User = require('../models/User');

const reviews = [
  {
    name: 'Fatima Ahmed',
    rating: 5,
    comment: 'Areej transformed my approach to managing PCOS. Her faith-centered nutrition plans align perfectly with my values and I\'ve seen real results in just 3 months!',
    picture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=fatima',
    status: 'approved'
  },
  {
    name: 'Amina Khan',
    rating: 5,
    comment: 'During my pregnancy, Areej\'s personalized meal plans made all the difference. She respects my Pakistani food culture while ensuring optimal nutrition for my baby.',
    picture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=amina',
    status: 'approved'
  },
  {
    name: 'Hira Malik',
    rating: 4,
    comment: 'The breastfeeding support was invaluable. Areej combined modern nutrition science with Islamic principles, making me feel supported spiritually and physically.',
    picture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=hira',
    status: 'approved'
  },
  {
    name: 'Zainab Hassan',
    rating: 5,
    comment: 'The WhatsApp support is amazing! Areej is always there to motivate and adjust my plan. I\'ve lost weight without sacrificing the foods I love.',
    picture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zainab',
    status: 'approved'
  },
  {
    name: 'Noor Rashid',
    rating: 5,
    comment: 'Areej\'s approach using Sunnah-based foods is revolutionary. Black seed, dates, and honey are not just food—they\'re part of my healing journey.',
    picture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=noor',
    status: 'approved'
  },
  {
    name: 'Sara Yousaf',
    rating: 4,
    comment: 'My hormonal cycles are now regular for the first time in years. Areej\'s evidence-based but culturally sensitive approach works brilliantly.',
    picture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sara',
    status: 'approved'
  }
];

async function run() {
  try {
    await connectDB();
    
    // Find or create a test user
    let testUser = await User.findOne({ email: 'client@healthcove.com' });
    if (!testUser) {
      testUser = await User.create({
        name: 'Test Client',
        email: 'client@healthcove.com',
        password: 'ClientPassword2026!',
        role: 'client',
        picture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=client'
      });
      console.log('✅ Created test client user');
    }
    
    // Add user ID to all reviews
    const reviewsWithUser = reviews.map(review => ({
      ...review,
      user: testUser._id
    }));
    
    // Clear existing reviews and seed new ones
    await Review.deleteMany({});
    await Review.insertMany(reviewsWithUser);
    console.log(`✅ Seeded ${reviews.length} reviews. All approved and visible on public page.`);
  } catch (error) {
    console.error('❌ Failed to seed reviews:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

run();
