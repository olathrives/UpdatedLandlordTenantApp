import express from 'express';
import multer from 'multer';
import path from 'path';
import auth from '../middleware/auth.js';
import Agreement from '../models/Agreement.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './uploads');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Upload agreement (file optional)
router.post('/', auth, upload.single('file'), async (req, res) => {
  try {
    const { title, description, counterpart } = req.body;
    const fileUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
    const agreement = await Agreement.create({ owner: req.user.id, counterpart, title, description, fileUrl });
    res.json(agreement);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get agreements for user
router.get('/', auth, async (req, res) => {
  try {
    const ags = await Agreement.find({ owner: req.user.id }).sort('-createdAt');
    res.json(ags);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
