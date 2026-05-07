import express from 'express';
import auth from '../middleware/auth.js';
import Payment from '../models/Payment.js';

const router = express.Router();

// Log a payment
router.post('/', auth, async (req, res) => {
  try {
    const { amount, currency, landlordId, notes } = req.body;
    const payment = await Payment.create({ tenant: req.user.id, landlord: landlordId, amount, currency, notes });
    res.json(payment);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get payments for user
router.get('/', auth, async (req, res) => {
  try {
    const payments = await Payment.find({ tenant: req.user.id }).sort('-createdAt');
    res.json(payments);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
