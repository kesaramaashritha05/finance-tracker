const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  monthKey: {
    type: String, // YYYY-MM
    required: true
  },
  category: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index to ensure uniqueness per user, month, and category
budgetSchema.index({ userId: 1, monthKey: 1, category: 1 }, { unique: true });

module.exports = mongoose.model('Budget', budgetSchema);
