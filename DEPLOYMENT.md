# 🚀 Deployment Guide - Landlord-Tenant Evidence & Dispute Archive

Choose your hosting platform and follow the steps below.

---

## 🌐 Frontend Deployment (React/Vite)

### Option 1: **Vercel** (Recommended - Free + Easy)

1. **Create Vercel Account**
   - Go to https://vercel.com
   - Sign up with GitHub/GitLab/Bitbucket

2. **Deploy**
   ```bash
   cd frontend
   npm install -g vercel
   vercel
   ```
   - Follow prompts
   - Set environment variables in Vercel dashboard:
     ```
     VITE_API_URL=https://your-backend-url/api
     VITE_STRIPE_PUBLISHABLE_KEY=pk_live_your_key
     ```

3. **Custom Domain** (Optional)
   - In Vercel dashboard → Settings → Domains
   - Add your custom domain

---

### Option 2: **Netlify**

1. **Create Netlify Account**
   - Go to https://netlify.com
   - Connect GitHub repo

2. **Configure Build**
   - Build command: `npm run build`
   - Publish directory: `dist`

3. **Set Environment Variables**
   - Site settings → Build & deploy → Environment
   - Add `VITE_API_URL` and `VITE_STRIPE_PUBLISHABLE_KEY`

---

### Option 3: **GitHub Pages** (Free, No Backend Support)
```bash
cd frontend
npm run build
# Deploy dist/ to gh-pages branch
```

---

## 🖥️ Backend Deployment (Node.js/Express)

### Option 1: **Railway** (Recommended - $5/month)

1. **Create Railway Account**
   - Go to https://railway.app
   - Sign up with GitHub

2. **Deploy**
   ```bash
   npm install -g @railway/cli
   railway login
   railway init
   railway up
   ```

3. **Add Environment Variables**
   - Railway dashboard → Variables
   - Add all keys from `.env`:
     ```
     MONGO_URI=mongodb+srv://...
     JWT_SECRET=...
     STRIPE_SECRET_KEY=...
     AWS_ACCESS_KEY_ID=...
     AWS_SECRET_ACCESS_KEY=...
     AWS_REGION=us-east-1
     AWS_S3_BUCKET=...
     STRIPE_WEBHOOK_SECRET=...
     NODE_ENV=production
     ```

4. **Get Deploy URL**
   - Copy the generated URL from Railway dashboard
   - Update frontend `VITE_API_URL` to this URL

---

### Option 2: **Render** (Free + Paid Options)

1. **Create Render Account**
   - Go to https://render.com
   - Sign up with GitHub

2. **Create Web Service**
   - New → Web Service
   - Connect GitHub repo (backend folder)
   - Build command: `npm install`
   - Start command: `npm start`

3. **Configure**
   - Add environment variables (same as above)
   - Set Node version: 18 or higher

4. **Custom Domain** (Optional)
   - Settings → Custom Domain

---

### Option 3: **Heroku** (Paid or Free Trial)

1. **Create Heroku Account**
   - Go to https://heroku.com
   - Sign up

2. **Install Heroku CLI**
   ```bash
   npm install -g heroku
   heroku login
   ```

3. **Deploy**
   ```bash
   cd backend
   heroku create your-app-name
   git push heroku main
   ```

4. **Set Environment Variables**
   ```bash
   heroku config:set MONGO_URI=mongodb+srv://...
   heroku config:set JWT_SECRET=...
   heroku config:set STRIPE_SECRET_KEY=...
   # ... set all variables
   ```

---

### Option 4: **DigitalOcean Apps** ($5+/month)

1. **Create DigitalOcean Account**
   - Go to https://digitalocean.com
   - Sign up

2. **Create App**
   - Apps → Create App
   - Connect GitHub repo
   - Choose Node.js buildpack

3. **Configure**
   - Set environment variables
   - Set HTTP routes: `/api`

---

## 🗄️ Database Setup

### MongoDB Atlas (Free Cloud Hosting)

1. **Create Cluster**
   - Go to https://mongodb.com/cloud/atlas
   - Sign up free account
   - Create a cluster (M0 free tier)

2. **Create Database User**
   - Security → Database Access
   - Add database user with strong password

3. **Get Connection String**
   - Databases → Connect → Drivers
   - Copy connection string
   - Update `MONGO_URI` in backend env:
     ```
     mongodb+srv://username:password@cluster.mongodb.net/landlord_tenant?retryWrites=true&w=majority
     ```

4. **IP Whitelist**
   - Security → Network Access
   - Add IP address of your deployment server (or 0.0.0.0 for all)

---

## 💳 Stripe Setup for Production

1. **Stripe Account**
   - Go to https://stripe.com
   - Create account
   - Get live keys (not test keys)

2. **Create Products & Prices**
   - Products → Create product
   - Create 3 products for subscription tiers:
     - Tenant Plan: $9.99/month
     - Landlord Plan: $29.99/month
     - Enterprise Plan: $99.99/month
   - Note the price IDs

3. **Webhook Setup**
   - Webhooks → Add endpoint
   - Endpoint URL: `https://your-backend-url/api/stripe/webhook`
   - Events to listen: 
     - payment_intent.succeeded
     - customer.subscription.updated
     - customer.subscription.deleted
   - Copy webhook signing secret to `.env`:
     ```
     STRIPE_WEBHOOK_SECRET=whsec_...
     ```

4. **Update Environment**
   - Use `sk_live_...` keys (not test keys)
   - Update all deployment platforms

---

## ☁️ AWS S3 Setup (Optional but Recommended)

1. **Create AWS Account**
   - Go to https://aws.amazon.com
   - Sign up (free tier available)

2. **Create S3 Bucket**
   - S3 Dashboard → Create bucket
   - Bucket name: `landlord-tenant-vault`
   - Block all public access

3. **Create IAM User**
   - IAM → Users → Create user
   - Attach policy: AmazonS3FullAccess (restrict to bucket)
   - Create access key
   - Save credentials

4. **Update Backend .env**
   ```
   AWS_ACCESS_KEY_ID=AKIA...
   AWS_SECRET_ACCESS_KEY=...
   AWS_REGION=us-east-1
   AWS_S3_BUCKET=landlord-tenant-vault
   ```

---

## 📋 Quick Deployment Checklist

### Before Deploying Backend
- [ ] MongoDB Atlas cluster created and connection string ready
- [ ] Stripe account with live keys and webhook configured
- [ ] AWS S3 bucket (optional) with IAM user credentials
- [ ] Strong `JWT_SECRET` generated
- [ ] `NODE_ENV=production` in `.env`
- [ ] All environment variables configured on hosting platform

### Before Deploying Frontend
- [ ] Backend is deployed and URL is known
- [ ] `VITE_API_URL` points to deployed backend
- [ ] `VITE_STRIPE_PUBLISHABLE_KEY` is live Stripe key
- [ ] Build command works: `npm run build`

---

## 🔄 Recommended Deployment Flow

1. **Deploy Backend First**
   - Get API URL from Railway/Render/Heroku
   - Test endpoints with Postman: `https://your-api-url/api/auth/me`

2. **Update Frontend Config**
   - Update `.env.local` with backend URL
   - Test locally with `npm run dev`

3. **Deploy Frontend**
   - Push to GitHub/connect to Vercel/Netlify
   - Set environment variables on platform
   - Verify app loads and connects to backend

4. **Test Full Flow**
   - Register new account
   - Upload document
   - Test Stripe subscription (test mode first)
   - Verify audit logs in MongoDB

---

## 🧪 Testing Production Setup

### Test Backend
```bash
# Replace with your deployed URL
curl https://your-backend-url/api/auth/me
# Should return 401 (no token) - this is correct

# Test with token
curl -H "Authorization: Bearer your_token" \
  https://your-backend-url/api/documents
```

### Test Frontend
- Open frontend URL in browser
- Test registration
- Test login
- Test document upload
- Test subscription (use Stripe test card: 4242 4242 4242 4242)

---

## 🐛 Troubleshooting

### Backend won't start on deployment
- Check `NODE_ENV=production`
- Verify all environment variables are set
- Check MongoDB connection string has correct IP whitelist
- Review deployment logs for errors

### Frontend API calls fail
- Check `VITE_API_URL` is correct and deployed backend is running
- Check CORS is configured for frontend domain
- Check browser console for network errors

### Stripe webhook not working
- Verify webhook URL is correct
- Check webhook signing secret in `.env`
- Verify events are being sent (Stripe dashboard → Webhooks → Recent attempts)

### Database connection errors
- Check MongoDB username/password in connection string
- Check IP whitelist in MongoDB Atlas
- Verify `MONGO_URI` format is correct

---

## 📊 Monitoring & Logs

### Backend Logs
- **Railway**: Dashboard → Logs
- **Render**: Dashboard → Logs
- **Heroku**: `heroku logs -t`

### Database Logs
- MongoDB Atlas → Monitoring → Logs

### Frontend Errors
- Vercel/Netlify → Deployments → View logs
- Browser console for client-side errors

---

## 🔒 Post-Deployment Security

1. **Enable HTTPS** (automatic on all platforms)
2. **Update CORS**
   ```javascript
   app.use(cors({
     origin: 'https://your-frontend-domain.com'
   }))
   ```
3. **Enable rate limiting** (install `express-rate-limit`)
4. **Regular backups** of MongoDB
5. **Monitor Stripe events** for fraud
6. **Enable 2FA** on all service accounts (Stripe, AWS, MongoDB)

---

## 💰 Cost Estimates (Monthly)

- **MongoDB Atlas**: Free (M0) → $57+ (M10)
- **Stripe**: 2.9% + $0.30 per transaction
- **AWS S3**: ~$0.023 per GB stored
- **Railway Backend**: $5-20 depending on usage
- **Vercel Frontend**: Free (with limits) → $20+ (Pro)
- **Render**: Free → $7/month (paid tier)

**Minimum Monthly Cost**: ~$5-10 (backend hosting + MongoDB free tier)

---

## ✨ You're Ready to Deploy!

Choose your platforms, follow the steps above, and your production app will be live. Start with free tiers and upgrade as your user base grows.

Questions? Check individual platform documentation or refer to the main `README.md`.
