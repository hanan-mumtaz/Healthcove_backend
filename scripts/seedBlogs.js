require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Blog = require('../models/Blog');
const User = require('../models/User');

const blogs = [
  {
    title: 'PCOS Management Through Islamic Nutrition',
    content: `
      PCOS (Polycystic Ovary Syndrome) is one of the most common endocrine disorders affecting women of reproductive age. 
      Management often begins with lifestyle changes, particularly nutrition. This article explores how Islamic principles 
      and Sunnah-based foods can support PCOS management naturally.
      
      ## Understanding PCOS
      PCOS affects insulin sensitivity and hormone levels. Many women experience irregular cycles, weight gain, and 
      metabolic challenges. The good news is that targeted nutrition can significantly improve symptoms.
      
      ## Sunnah Foods for PCOS
      - **Black Seed (Nigella sativa)**: Known for hormone regulation and anti-inflammatory properties
      - **Dates and Honey**: Natural energy sources with lower glycemic impact when paired with protein
      - **Olive Oil**: Anti-inflammatory and supports hormone balance
      - **Whole Grains**: Traditional Pakistani grains like barley and chickpeas for sustained energy
      
      ## Practical Steps
      1. Focus on whole, unprocessed foods
      2. Balance every meal with protein, fat, and fiber
      3. Stay hydrated with water and herbal teas
      4. Incorporate gentle movement daily
      
      Remember, healing is a journey. With Tawakkul (trust in Allah) and consistent effort, positive changes will follow.
    `,
    category: 'PCOS Health',
    status: 'Published',
    tags: ['PCOS', 'Nutrition', 'Islamic Health', 'Women Health'],
    isFeatured: true,
    readTime: '7 min read',
    image: 'https://images.unsplash.com/photo-1511688858344-1855dd36172f?auto=format&fit=crop&q=80&w=2000'
  },
  {
    title: 'Pregnancy Nutrition: First Trimester Essentials',
    content: `
      The first trimester is a critical period for fetal development. What you eat directly impacts your baby's growth 
      and your own wellbeing. Let's explore the essential nutrients every expectant mother needs during these crucial months.
      
      ## First Trimester Nutrition Guide
      
      ### Essential Nutrients
      - **Folic Acid**: Prevents neural tube defects. Found in leafy greens, legumes, and fortified foods
      - **Iron**: Supports increased blood volume. Red meat, lentils, and spinach are excellent sources
      - **Calcium**: Builds baby's bones. Include dairy, fortified plant milks, and leafy greens
      - **Protein**: Essential for fetal growth. Aim for 70g daily from fish, eggs, beans, and chicken
      
      ### Managing First Trimester Symptoms
      Nausea and food aversions are common. Here's what helps:
      - Eat small, frequent meals
      - Stay hydrated throughout the day
      - Ginger tea can help with nausea
      - Listen to your body's cravings (within reason!)
      
      ### Foods to Avoid
      - Raw or undercooked meat, eggs, and seafood
      - High-mercury fish
      - Unpasteurized dairy products
      - Excessive caffeine
      
      Your nutritional choices during pregnancy create the foundation for your baby's health. Take it one meal at a time!
    `,
    category: 'Pregnancy',
    status: 'Published',
    tags: ['Pregnancy', 'Nutrition', 'First Trimester', 'Maternal Health'],
    isFeatured: false,
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=2000'
  },
  {
    title: 'Breastfeeding Nutrition: Feeding Your Baby Naturally',
    content: `
      Breastfeeding is one of the most beautiful journeys of motherhood, but it also comes with unique nutritional needs. 
      What you eat during this phase directly affects your milk production and quality. Let's explore how to nourish 
      yourself while nourishing your baby.
      
      ## Caloric Needs While Breastfeeding
      Breastfeeding mothers need approximately 300-500 extra calories daily compared to pre-pregnancy needs. 
      These calories should come from nutrient-dense foods, not empty calories.
      
      ## Lactation-Boosting Foods
      - **Oats**: Traditional galactagogue rich in iron and fiber
      - **Barley**: Used in Pakistani cuisine for milk production
      - **Fennel Seeds**: Supports milk flow naturally
      - **Sesame Seeds**: High in calcium, especially helpful for bone health
      - **Nuts and Seeds**: Provide healthy fats essential for baby's brain development
      
      ## Hydration is Key
      Drink plenty of water - aim for 8-10 glasses daily. Many lactating mothers find that drinking water 
      with each nursing session helps maintain milk supply.
      
      ## Foods to Avoid While Breastfeeding
      - Excessive caffeine (can make baby fussy)
      - Strong spices (unless baby tolerates them)
      - Common allergens if there's family history
      
      ## Self-Care While Nursing
      Remember to prioritize your own nutrition and rest. A nourished mother produces abundant, nutritious milk 
      for her baby. This is not selfish - it's essential healthcare!
    `,
    category: 'Maternal Nutrition',
    status: 'Published',
    tags: ['Breastfeeding', 'Lactation', 'Maternal Nutrition', 'Postpartum'],
    isFeatured: false,
    readTime: '8 min read',
    image: 'https://images.unsplash.com/photo-1516634612042-f1b75dd2f67f?auto=format&fit=crop&q=80&w=2000'
  }
];

async function run() {
  try {
    await connectDB();
    
    // Find or create admin user
    let adminUser = await User.findOne({ email: 'admin@healthcove.com' });
    if (!adminUser) {
      adminUser = await User.create({
        name: 'Areej Admin',
        email: 'admin@healthcove.com',
        password: 'AdminHealthCove2026!', // Will be hashed by pre-save hook
        role: 'admin',
        picture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin'
      });
      console.log('✅ Created admin user');
    }
    
    // Add author ID to all blogs
    const blogsWithAuthor = blogs.map(blog => ({
      ...blog,
      author: adminUser._id
    }));
    
    // Clear existing blogs and seed new ones
    await Blog.deleteMany({});
    await Blog.insertMany(blogsWithAuthor);
    console.log(`✅ Seeded ${blogs.length} blogs. Featured: 1, Normal: 2`);
  } catch (error) {
    console.error('❌ Failed to seed blogs:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

run();
