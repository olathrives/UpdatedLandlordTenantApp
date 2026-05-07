import mongoose from 'mongoose';

const AgreementSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  counterpart: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  title: { type: String },
  description: { type: String },
  fileUrl: { type: String },
  uploadedAt: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model('Agreement', AgreementSchema);
