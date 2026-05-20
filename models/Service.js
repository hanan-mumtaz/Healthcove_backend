const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true, trim: true },
    features: [{ type: String, required: true }],
    iconKey: {
      type: String,
      required: true,
      enum: ['pregnancy', 'pcos', 'maternal', 'prophetic', 'support', 'lifestyle'],
    },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);