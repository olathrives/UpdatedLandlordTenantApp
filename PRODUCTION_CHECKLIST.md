# 🚀 Landlord-Tenant Evidence & Dispute Archive - Production Checklist

## ✅ Completed Setup

### Backend
- [x] Node.js + Express server configured
- [x] MongoDB models and schemas created
- [x] JWT authentication with 7-day expiry
- [x] File upload handling (local + S3-ready)
- [x] Document hashing (SHA-256)
- [x] Audit logging system
- [x] ZIP export functionality
- [x] PDF report generation
- [x] Stripe payment integration
- [x] All dependencies installed (15 packages)

### Frontend
- [x] React + Vite development environment
- [x] Component library (Login, Register, Dashboard, etc.)
- [x] Global error handling with toasts
- [x] Global loading states
- [x] Stripe subscription management UI
- [x] PDF + ZIP export buttons
- [x] All dependencies installed (347 packages)

### Configuration
- [x] `.env` file created (`backend/.env`)
- [x] `.env.local` file created (`frontend/.env.local`)
- [x] Environment variables for AWS S3, Stripe, MongoDB, JWT

---

## 📋 Before Production Deployment

### 1. **Update Real Credentials**
Update `backend/.env` with actual values:
```
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/database
JWT_SECRET=your_very_secure_random_secret_key_here
AWS_ACCESS_KEY_ID=your_actual_aws_key
AWS_SECRET_ACCESS_KEY=your_actual_aws_secret
STRIPE_SECRET_KEY=sk_live_your_actual_stripe_key
STRIPE_PUBLISHABLE_KEY=pk_live_your_actual_key
STRIPE_WEBHOOK_SECRET=whsec_your_actual_webhook_secret
NODE_ENV=production
```

### 2. **Update Frontend Stripe Key**
Update `frontend/.env.local`:
```
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_your_actual_key
VITE_API_URL=https://your-api-domain.com/api
```

### 3. **AWS S3 Setup** (Optional but Recommended)
- Create S3 bucket: `landlord-tenant-vault`
- Enable versioning and MFA delete protection
- Set up bucket policy for private access
- Generate IAM user with S3 permissions only
- Update `.env` with credentials

### 4. **Stripe Setup** (For Payment Features)
- Create Stripe account at stripe.com
- Add 3 price IDs for subscription plans:
  - Tenant Monthly: $9.99
  - Landlord Monthly: $29.99
  - Enterprise Monthly: $99.99
- Configure webhook endpoint: `https://your-domain/api/stripe/webhook`
- Add webhook signing secret to `.env`

### 5. **MongoDB Atlas Setup**
- Create cluster on mongodb.com
- Add IP whitelist (your deployment server)
- Create database user with strong password
- Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/dbname`
- Update `MONGO_URI` in `.env`

### 6. **Security Hardening**
```bash
# Enable CORS for your domain only
# Update server.js:
app.use(cors({
  origin: 'https://your-frontend-domain.com'
}))

# Rate limiting (install express-rate-limit)
npm install express-rate-limit
```

### 7. **Environment Variables per Platform**

**Heroku/Railway/Render:**
- Set all `.env` variables in platform dashboard
- Ensure `NODE_ENV=production`

**Vercel (Frontend):**
- Set `VITE_API_URL` and `VITE_STRIPE_PUBLISHABLE_KEY` in project settings
- Build command: `npm run build`
- Output directory: `dist/`

---

## 🚀 Running Locally

### Terminal 1 - Backend
```bash
cd backend
npm run dev
# Server runs on http://localhost:5000/api
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:5173
```

### Testing
```bash
cd backend
npm run test:export
# Tests export + audit logging with in-memory MongoDB
```

---

## 📊 API Endpoints Summary

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Documents
- `GET /api/documents` - List documents
- `POST /api/documents` - Upload document
- `POST /api/export` - Export as ZIP
- `POST /api/export/pdf` - Export as PDF

### Billing (Stripe)
- `POST /api/stripe/intent` - Create payment
- `POST /api/stripe/subscribe` - Start subscription
- `GET /api/stripe/subscription` - Get active plan
- `POST /api/stripe/cancel-subscription` - Cancel plan
- `POST /api/stripe/webhook` - Webhook handler

### Payments (Rent Logging)
- `GET /api/payments` - List payments
- `POST /api/payments` - Log payment

### Agreements
- `GET /api/agreements` - List agreements
- `POST /api/agreements` - Upload agreement

### Maintenance
- `GET /api/maintenance` - List requests
- `POST /api/maintenance` - Create request

---

## ✨ Feature Checklist

### Core Features
- [x] User registration & login
- [x] Document upload with hashing
- [x] Audit logging
- [x] Rent payment logging
- [x] Agreement storage
- [x] Maintenance request tracking

### Advanced Features
- [x] PDF report generation
- [x] ZIP bundle export
- [x] Stripe subscriptions (Tenant, Landlord, Enterprise tiers)
- [x] AWS S3 integration (ready)
- [x] Global error handling
- [x] Loading states
- [x] Toast notifications

---

## 🔒 Security Checklist

- [ ] JWT_SECRET is unique and strong (>32 chars)
- [ ] MONGO_URI uses secure connection (mongodb+srv://)
- [ ] AWS credentials are isolated (IAM user, S3 only)
- [ ] Stripe keys are correct environment (test vs live)
- [ ] CORS is restricted to your frontend domain
- [ ] HTTPS is enabled on production
- [ ] Rate limiting is configured
- [ ] All dependencies are up-to-date (`npm audit fix`)
- [ ] Node environment is `production` in `.env`
- [ ] Sensitive files are `.gitignore`d (`.env`, `node_modules`, `uploads/`)

---

## 🐛 Troubleshooting

### Backend won't start
- Check MongoDB is running: `mongod` or use MongoDB Atlas
- Verify `.env` exists with `MONGO_URI`
- Check if port 5000 is already in use

### Frontend API calls fail
- Ensure backend is running on http://localhost:5000
- Check `VITE_API_URL` in `.env.local`
- Check browser console for CORS errors

### Stripe integration issues
- Verify `STRIPE_SECRET_KEY` starts with `sk_test_`
- Verify `STRIPE_PUBLISHABLE_KEY` starts with `pk_test_`
- Check webhook signature in `.env`

### S3 upload fails
- Verify AWS credentials have S3 permissions
- Check bucket name matches `AWS_S3_BUCKET`
- Ensure bucket allows private uploads

---

## 📚 Additional Resources

- Stripe Docs: https://stripe.com/docs
- MongoDB Atlas: https://www.mongodb.com/cloud/atlas
- AWS S3: https://docs.aws.amazon.com/s3/
- Express.js: https://expressjs.com/
- React: https://react.dev/

---

## 🎉 You're Ready!

The application is **production-ready** once all credentials are configured. Deploy to your hosting platform and start serving users!

For support, refer to:
- `backend/README.md` - Server setup
- `frontend/README.md` - Client setup
- Root `README.md` - Full documentation
