require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Service = require('../models/Service');

const services = [
  {
    title: 'Pregnancy Nutrition Program',
    slug: 'pregnancy-nutrition-program',
    description: 'Comprehensive nutritional support for expecting mothers to ensure optimal fetal development and maternal well-being.',
    features: ['Trimester-specific plans', 'Fetal growth support', 'Nausea and craving management', 'Postpartum recovery'],
    iconKey: 'pregnancy',
    displayOrder: 1,
    isActive: true,
  },
  {
    title: "Women's Health and PCOS",
    slug: 'womens-health-and-pcos',
    description: 'Targeted hormonal balance through science-backed nutrition that honors your traditional Pakistani food culture.',
    features: ['Insulin sensitivity plans', 'Hormonal regulation', 'Weight management', 'Cycle tracking support'],
    iconKey: 'pcos',
    displayOrder: 2,
    isActive: true,
  },
  {
    title: 'Maternal and Child Nutrition',
    slug: 'maternal-and-child-nutrition',
    description: 'Expert guidance on breastfeeding nutrition and healthy weaning practices for your infant\'s first 1000 days.',
    features: ['Lactation support', 'First foods for weaning', 'Toddler nutrition', 'Anemia prevention'],
    iconKey: 'maternal',
    displayOrder: 3,
    isActive: true,
  },
  {
    title: 'Prophetic Medicine and Tibb',
    slug: 'prophetic-medicine-and-tibb',
    description: 'Integrating the healing wisdom of Sunnah, like black seed and dates, with modern clinical nutritional science.',
    features: ['Sunnah-based foods', 'Digestive health', 'Faith-centered healing', 'Lifestyle guidance'],
    iconKey: 'prophetic',
    displayOrder: 4,
    isActive: true,
  },
  {
    title: '1-on-1 Virtual Coaching',
    slug: 'one-on-one-virtual-coaching',
    description: 'Direct access to Areej via WhatsApp and video calls for constant motivation and plan adjustments.',
    features: ['Weekly WhatsApp check-ins', 'Progress monitoring', 'Cultural food swaps', 'Follow-up support'],
    iconKey: 'support',
    displayOrder: 5,
    isActive: true,
  },
  {
    title: 'Weight Management and Lifestyle Reset',
    slug: 'weight-management-and-lifestyle-reset',
    description: 'Practical support for sustainable fat loss, habit building, and long-term routine changes that fit real life.',
    features: ['Personalized meal structure', 'Sustainable fat loss', 'Habit tracking', 'Progress reviews'],
    iconKey: 'lifestyle',
    displayOrder: 6,
    isActive: true,
  },
];

async function run() {
  try {
    await connectDB();
    await Service.deleteMany({});
    await Service.insertMany(services);
    console.log(`Seeded ${services.length} services.`);
  } catch (error) {
    console.error('Failed to seed services:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

run();