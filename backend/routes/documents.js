import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import auth from '../middleware/auth.js';
import Document from '../models/Document.js';
import { createAudit } from '../middleware/audit.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, './uploads'); },
  filename: function (req, file, cb) { cb(null, Date.now() + '-' + file.originalname); }
});
const upload = multer({ storage });

// Upload a document (file required)
router.post('/', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'File is required' });
    const { title, description, tags, relatedModel, relatedId } = req.body;
    const filePath = path.join(process.cwd(), 'uploads', req.file.filename);
    const buffer = fs.readFileSync(filePath);
    const hash = crypto.createHash('sha256').update(buffer).digest('hex');

    const doc = await Document.create({
      owner: req.user.id,
      title: title || req.file.originalname,
      description,
      fileUrl: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
      hash,
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      relatedModel,
      relatedId
    });

    await createAudit(req, 'upload_document', { targetModel: 'Document', targetId: doc._id });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// List user's documents
router.get('/', auth, async (req, res) => {
  try {
    const docs = await Document.find({ owner: req.user.id }).sort('-createdAt');
    res.json(docs);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get a single document metadata
router.get('/:id', auth, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Not found' });
    if (doc.owner.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
    res.json(doc);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Delete a document
router.delete('/:id', auth, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Not found' });
    if (doc.owner.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });

    const filePath = path.join(process.cwd(), doc.fileUrl.replace(/^\//, ''));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await Document.findByIdAndDelete(req.params.id);
    await createAudit(req, 'delete_document', { targetModel: 'Document', targetId: req.params.id });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
