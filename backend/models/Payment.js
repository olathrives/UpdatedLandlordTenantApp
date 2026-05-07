import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema({
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  landlord: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  timestamp: { type: Date, default: Date.now },
  notes: { type: String },
}, { timestamps: true });

export default mongoose.model('Payment', PaymentSchema);
