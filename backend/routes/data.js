const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const Goal = require('../models/Goal');
const Category = require('../models/Category');

// --- CATEGORIES ---

// Get all categories for a user (including custom ones)
router.get('/categories', auth, async (req, res) => {
  try {
    const customCategories = await Category.find({ userId: req.user.id });
    res.json(customCategories);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add a custom category
router.post('/categories', auth, async (req, res) => {
  try {
    const { name, color } = req.body;
    let category = await Category.findOne({ userId: req.user.id, name });
    if (category) {
      return res.status(400).json({ message: 'Category already exists' });
    }
    
    category = new Category({
      userId: req.user.id,
      name,
      color
    });
    await category.save();
    res.json(category);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// --- TRANSACTIONS ---

// Get all transactions for a user
router.get('/transactions', auth, async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user.id }).sort({ date: -1, _id: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add a transaction
router.post('/transactions', auth, async (req, res) => {
  try {
    const { date, description, category, amount, account, type, notes } = req.body;
    const newTx = new Transaction({
      userId: req.user.id,
      date,
      description,
      category,
      amount,
      account,
      type,
      notes
    });
    const tx = await newTx.save();
    res.json(tx);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a transaction
router.delete('/transactions/:id', auth, async (req, res) => {
  try {
    const tx = await Transaction.findById(req.params.id);
    if (!tx) return res.status(404).json({ message: 'Transaction not found' });
    if (tx.userId.toString() !== req.user.id) return res.status(401).json({ message: 'Unauthorized' });
    
    await Transaction.deleteOne({ _id: req.params.id });
    res.json({ message: 'Transaction removed' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// --- BUDGETS ---

// Get all budgets for a user
router.get('/budgets', auth, async (req, res) => {
  try {
    const budgets = await Budget.find({ userId: req.user.id });
    res.json(budgets);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Set a budget (create or update)
router.post('/budgets', auth, async (req, res) => {
  try {
    const { monthKey, category, amount } = req.body;
    const budget = await Budget.findOneAndUpdate(
      { userId: req.user.id, monthKey, category },
      { amount, updatedAt: Date.now() },
      { upsert: true, new: true }
    );
    res.json(budget);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// --- GOALS ---

// Get all goals for a user
router.get('/goals', auth, async (req, res) => {
  try {
    const goals = await Goal.find({ userId: req.user.id });
    res.json(goals);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add a goal
router.post('/goals', auth, async (req, res) => {
  try {
    const { name, icon, targetAmount, savedAmount, deadline } = req.body;
    const newGoal = new Goal({
      userId: req.user.id,
      name,
      icon,
      targetAmount,
      savedAmount,
      deadline
    });
    const goal = await newGoal.save();
    res.json(goal);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add funds to a goal
router.patch('/goals/:id/funds', auth, async (req, res) => {
  try {
    const { amount } = req.body;
    const goal = await Goal.findById(req.params.id);
    if (!goal) return res.status(404).json({ message: 'Goal not found' });
    if (goal.userId.toString() !== req.user.id) return res.status(401).json({ message: 'Unauthorized' });

    goal.savedAmount += amount;
    await goal.save();
    res.json(goal);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a goal
router.delete('/goals/:id', auth, async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id);
    if (!goal) return res.status(404).json({ message: 'Goal not found' });
    if (goal.userId.toString() !== req.user.id) return res.status(401).json({ message: 'Unauthorized' });

    await Goal.deleteOne({ _id: req.params.id });
    res.json({ message: 'Goal removed' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
