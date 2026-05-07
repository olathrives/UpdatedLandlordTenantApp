import express from 'express';
import multer from 'multer';
import auth from '../middleware/auth.js';
import Maintenance from '../models/Maintenance.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, './uploads'); },
  filename: function (req, file, cb) { cb(null, Date.now() + '-' + file.originalname); }
});
const upload = multer({ storage });

// Create maintenance request
router.post('/', auth, upload.array('photos', 6), async (req, res) => {
  try {
    const { title, description, landlord } = req.body;
    const photos = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];
    const m = await Maintenance.create({ requester: req.user.id, landlord, title, description, photos });
    res.json(m);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// List requests for user
router.get('/', auth, async (req, res) => {
  try {
    const items = await Maintenance.find({ requester: req.user.id }).sort('-createdAt');
    res.json(items);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
