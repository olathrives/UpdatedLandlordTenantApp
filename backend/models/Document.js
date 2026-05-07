import mongoose from 'mongoose';

const DocumentSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String },
  fileUrl: { type: String, required: true },
  fileName: { type: String },
  fileSize: { type: Number },
  fileType: { type: String },
  hash: { type: String },
  tags: [String],
  relatedModel: { type: String },
  relatedId: { type: mongoose.Schema.Types.ObjectId },
  uploadedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('Document', DocumentSchema);
