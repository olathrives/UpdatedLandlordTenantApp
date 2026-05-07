# Landlord-Tenant Evidence & Dispute Archive

A full-stack digital rent & agreement vault with advanced features for documenting and managing landlord-tenant relationships.

## Features

### Core Features
- **User Authentication**: JWT-based login/register with role-based access (tenant, landlord, admin)
- **Document Management**: Upload, store, and organize evidence with SHA-256 integrity hashing
- **Payment Logging**: Record rent payments with timestamps and notes
- **Agreement Storage**: Upload and organize rental agreements
- **Maintenance Tracking**: Log maintenance requests with photo uploads
- **Audit Logging**: Complete activity logs for compliance and disputes

### Advanced Features

#### 1. **PDF Export with Reports**
- Export selected documents as a formatted PDF report
- Includes document metadata, upload dates, and integrity hashes
- Audit trail logged for PDF export actions
- Endpoint: `POST /api/export/pdf` with selected document IDs

#### 2. **AWS S3 Cloud Storage** (Optional)
- Replace local file uploads with AWS S3 integration
- Secure, private file storage with access logging
- Scalable storage for large document volumes
- Configuration via environment variables:
  ```
  AWS_ACCESS_KEY_ID=your_key
  AWS_SECRET_ACCESS_KEY=your_secret
  AWS_REGION=us-east-1
  AWS_S3_BUCKET=your_bucket_name
  ```

#### 3. **Stripe Payment Integration**
- Monthly subscription plans for tenants and landlords
- Three tiers: Tenant ($9.99), Landlord ($29.99), Enterprise ($99.99)
- Secure payment processing with Stripe
- Webhook support for subscription updates
- Subscription management dashboard
- Configuration via environment variables:
  ```
  STRIPE_SECRET_KEY=sk_test_...
  STRIPE_PUBLISHABLE_KEY=pk_test_...
  STRIPE_WEBHOOK_SECRET=whsec_...
  ```

## Installation

### Backend Setup

1. **Install dependencies**:
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment (.env)**:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your MongoDB, JWT, AWS, and Stripe credentials.

3. **Start development server**:
   ```bash
   npm run dev
   ```
   Server runs on `http://localhost:5000/api`

4. **Run integration tests**:
   ```bash
   npm run test:export
   ```

### Frontend Setup

1. **Install dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Configure environment (.env.local)**:
   Create `.env.local` in the frontend folder:
   ```
   VITE_API_URL=http://localhost:5000/api
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```
   Frontend runs on `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Documents
- `GET /api/documents` - List user's documents
- `POST /api/documents` - Upload document
- `POST /api/export` - Export documents as ZIP
- `POST /api/export/pdf` - Export documents as PDF report

### Payments (Rent Logging)
- `GET /api/payments` - List user's payments
- `POST /api/payments` - Log a payment

### Agreements
- `GET /api/agreements` - List agreements
- `POST /api/agreements` - Upload agreement

### Maintenance
- `GET /api/maintenance` - List maintenance requests
- `POST /api/maintenance` - Create maintenance request

### Stripe Billing
- `POST /api/stripe/intent` - Create payment intent
- `POST /api/stripe/subscribe` - Subscribe to plan
- `GET /api/stripe/subscription` - Get active subscription
- `POST /api/stripe/cancel-subscription` - Cancel subscription
- `POST /api/stripe/webhook` - Stripe webhook handler

### Audit Logs
- `GET /api/audit-logs` - View activity logs (admin only)

## Database Models

### User
- `name`, `email`, `password`, `role` (tenant|landlord|admin)
- `stripeCustomerId`, `stripeSubscriptionId` (for Stripe integration)

### Document
- `owner`, `title`, `description`, `fileUrl`, `hash`, `tags`, `uploadedAt`

### Payment
- `tenant`, `landlord`, `amount`, `currency`, `timestamp`, `notes`

### Agreement
- `owner`, `counterpart`, `title`, `description`, `fileUrl`

### Maintenance
- `requester`, `landlord`, `title`, `description`, `photos`, `status`

### AuditLog
- `user`, `action`, `targetModel`, `targetId`, `details`, `ip`, `userAgent`, `createdAt`

## Optional Features to Implement

1. **Email Notifications**
   - Send payment confirmations, agreement uploads, maintenance updates
   - Use Nodemailer or SendGrid

2. **Two-Factor Authentication**
   - Enhance security with 2FA for sensitive accounts

3. **Document Versioning**
   - Track agreement modifications and version history

4. **Advanced Analytics**
   - Tenant-landlord dispute statistics, payment trends

5. **Mobile App**
   - React Native or Flutter app for document capture on-the-go

6. **Mediation Integration**
   - Export formatted evidence bundles for mediators/courts

## Security Considerations

- All files marked as private in S3 (no public access)
- JWT tokens expire after 7 days
- Password hashing with bcryptjs
- CORS configured for frontend only
- Stripe webhook signatures validated
- Input validation on all endpoints via express-validator

## Deployment

### Backend (Heroku/Railway/Render)
```bash
npm run build  # if applicable
npm start
```

### Frontend (Vercel/Netlify)
```bash
npm run build
# Deploy dist/ folder
```

### Environment Variables
Ensure all `.env` variables are configured on the hosting platform.

## Testing

Run the export integration test:
```bash
npm run test:export
```

Uses mongodb-memory-server for isolated testing without a real database.

## Support & Documentation

- Backend README: `backend/README.md`
- Frontend README: `frontend/README.md`
- API docs available at `http://localhost:5000/api/docs` (if Swagger enabled)

## License

Proprietary - Landlord-Tenant Evidence & Dispute Archive
