import mongoose from 'mongoose';

const MaintenanceSchema = new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  landlord: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  title: { type: String, required: true },
  description: { type: String },
  photos: [String],
  status: { type: String, enum: ['open','in_progress','resolved'], default: 'open' },
  createdAt: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model('Maintenance', MaintenanceSchema);
