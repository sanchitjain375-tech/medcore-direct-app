# MedCore Direct — B2B Healthcare Procurement & Quick-Commerce Platform

> **"Healthcare procurement, simplified."**  
> Direct-distribution B2B healthcare procurement MVP for the Indian healthcare industry (Phase 1: West Delhi).

## Zero-Install Cloud Setup (Browser-Only)

### Option 1: GitHub Codespaces (Recommended)
1. Push this folder to a GitHub repository.
2. Click **Code → Codespaces → Create codespace on main**.
3. `.devcontainer/devcontainer.json` automatically provisions **Node.js 20** and **PostgreSQL 16**.
4. Run:
   ```bash
   npx prisma migrate dev --name init
   npm run db:seed
   npm test
   npm run dev
   ```

### Option 2: Vercel + Neon / Supabase
1. Create a free PostgreSQL database on **Neon** or **Supabase** and copy the `DATABASE_URL`.
2. Import the GitHub repository into **Vercel**, set `DATABASE_URL` and `JWT_SECRET` in Environment Variables, and deploy.

## Demo Accounts (Seeded by `npm run db:seed`)
- **Super Admin**: `admin@medcoredirect.demo` / `Admin@Demo123`
- **Demo Customer**: `customer1@medcoredirect.demo` / `Customer@Demo123`
- **Purge Demo Data**: `npm run db:purge-demo`

## External Integrations & Known Limitations
- **Payments**: `PAYMENT_PROVIDER="test"` is active by default (clearly marked test mode). Set `PAYMENT_PROVIDER="razorpay"` with live keys for production.
- **Delivery**: `DELIVERY_PROVIDER="manual"` is active by default; Rapido Parcel & Uber Parcel adapters require live partner credentials.
- **Messaging**: WhatsApp Business API and SMS OTP are disabled until provider credentials are configured.
- **Regulatory**: Demo products use `isDemo: true` and placeholder data. Validate all licences (MD-41/42, Drugs & Cosmetics Act, CDSCO) with a qualified Indian regulatory professional before go-live.
