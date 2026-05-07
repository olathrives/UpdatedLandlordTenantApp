import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import authRoutes from './routes/auth.js';
import paymentRoutes from './routes/payments.js';
import agreementRoutes from './routes/agreements.js';
import maintenanceRoutes from './routes/maintenance.js';
import documentsRoutes from './routes/documents.js';
import exportRoutes from './routes/export.js';
import pdfExportRoutes from './routes/pdf-export.js';
import stripePaymentRoutes from './routes/stripe-payments.js';

const app = express();
app.use(cors());
app.use(express.json());

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/agreements', agreementRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/documents', documentsRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/export/pdf', pdfExportRoutes);
app.use('/api/stripe', stripePaymentRoutes);

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
