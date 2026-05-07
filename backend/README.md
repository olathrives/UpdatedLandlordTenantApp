# Landlord-Tenant Evidence Archive — Backend

Quick Node.js + Express backend scaffold for storing payments, agreements, and maintenance requests.

Setup

1. Copy `.env.example` to `.env` and set `MONGO_URI` and `JWT_SECRET`.
2. Install dependencies:

```bash
npm install
```

3. Start development server:

```bash
npm run dev
```

API endpoints live under `/api/*` (see `routes/`). Uploaded files are served from `/uploads`.
