# ERP Platform - Deployment & Operations Handbook

This document outlines the step-by-step procedure required to configure, migrate, seed, compile, and run the ERP application in local, development, and production environments.

---

## 1. System Requirements
- **Runtime Node.js**: version `^20.x` or `^22.x`
- **Package Manager**: `npm ^10.x`
- **Database**: `PostgreSQL ^14.x` or higher

---

## 2. Environment Variables Configuration

Create a `.env` file in the workspace root:

```env
# Database Settings
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/amdox_erp?schema=public"

# Security Parameters
JWT_SECRET="super-secure-jwt-secret-key-change-in-production-12345"
JWT_EXPIRES_IN="24h"

# Application Settings
PORT=3001
NODE_ENV="development"

# Frontend Integration
NEXT_PUBLIC_API_URL="http://localhost:3001/api/v1"
```

---

## 3. Database Initial Setup

### Step A: Run Schema Migrations
Applies the Prisma schema layout to your PostgreSQL database.
```bash
npx prisma migrate dev --name init_erp_schema
```

### Step B: Generate Prisma Client
Generates the local, type-safe Prisma client binary. Note: Stop all running backend/frontend dev servers before running this command on Windows to prevent `EPERM` lock file warnings.
```bash
npx prisma generate
```

### Step C: Seed Database
Populates accounts, tenants, administrators, employees, and historical inventory metrics.
```bash
npm run db:seed
```

---

## 4. Running Development Servers

Start the backend and frontend dev servers concurrently:
```bash
# Launch NestJS backend server (listening on port 3001)
npm run dev:backend

# Launch Next.js frontend app (listening on port 3000)
npm run dev:frontend
```

---

## 5. Production Compilation & Optimization

To compile the projects for optimized production runtime:

```bash
# Compile NestJS typescript backend modules
npm run build:backend

# Compile Next.js production frontend client
npm run build:frontend
```

---

## 6. PM2 Production Runtime Process Manager

To run the platform indefinitely under PM2:

1. Install PM2: `npm install -g pm2`
2. Create an `ecosystem.config.js` in the workspace root:
   ```javascript
   module.exports = {
     apps: [
       {
         name: "erp-backend",
         script: "apps/backend/dist/main.js",
         env: { NODE_ENV: "production" }
       },
       {
         name: "erp-frontend",
         script: "node_modules/next/dist/bin/next",
         args: "start apps/frontend",
         env: { PORT: 3000, NODE_ENV: "production" }
       }
     ]
   };
   ```
3. Start the stack: `pm2 start ecosystem.config.js`
