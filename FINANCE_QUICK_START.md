# 🚀 Finance Module - Quick Start Guide

## Prerequisites

- Node.js 18+
- PostgreSQL 14+ running on `localhost:5432`
- Database created: `amdox_erp`

## 1️⃣ Setup Database

```bash
cd d:\amdox

# Generate Prisma Client
npx prisma generate

# Apply migrations and seed data
npx prisma migrate dev --name add_finance_models

# Confirm when asked: "Do you want to reset the schema? (y/N)" → Type: y
```

This will:
- ✅ Create all tables (Account, JournalEntry, JournalLine, Transaction)
- ✅ Seed 1 test tenant (Acme Corporation)
- ✅ Seed 7 chart of accounts
- ✅ Seed 24 sample transactions (1 year of monthly data)
- ✅ Create admin user

## 2️⃣ Start Backend Server

```bash
cd d:\amdox
npm run dev:backend
```

Expected output:
```
🚀 API running on http://localhost:3001/api/v1
📚 Swagger docs at http://localhost:3001/api/docs
```

All finance endpoints will be mapped:
- ✅ /api/v1/finance/accounts (POST, GET)
- ✅ /api/v1/finance/journal (POST, GET)
- ✅ /api/v1/finance/transactions (POST, GET)
- ✅ /api/v1/finance/reports/balance (GET)
- ✅ /api/v1/finance/analytics (GET)

## 3️⃣ Start Frontend Server

Open a new terminal:
```bash
cd d:\amdox
npm run dev:frontend
```

Expected output:
```
▲ Next.js [version]
Local: http://localhost:3000
```

## 4️⃣ Login & Navigate

1. Open browser: **http://localhost:3000**
2. Click **"Sign In"** or go to **/login**
3. Enter credentials:
   - **Email:** `admin@acme.com`
   - **Password:** `Admin123!`
   - **Workspace:** `acme`
4. Click **"Sign In"**
5. You'll be redirected to dashboard
6. Click **Finance** in sidebar → **/dashboard/finance**

## 5️⃣ Explore Finance Module

### 📊 Dashboard Tab
- View 4 KPI cards: Revenue, Expenses, Net Profit, Assets
- 📈 Line chart: 12-month revenue vs. expense trend
- 📉 Pie chart: Top 5 expense categories

### 💰 Transactions Tab
- Browse all transactions (pre-seeded with sample data)
- 🔍 Search by reference or description
- 🏷️ Filter by type (Income, Expense, Transfer)
- ➕ Click "New Transaction" to record
  - Reference: `INC-999` (auto or custom)
  - Type: Income / Expense / Transfer
  - Amount: Enter decimal (e.g., 5000.00)
  - Description: e.g., "Consulting revenue"
  - Date: Pick date

### 📚 Accounts Tab
- View chart of accounts with balances
  - 1000 - Cash (ASSET): $150,000.00
  - 1100 - Accounts Receivable (ASSET): $50,000.00
  - 4000 - Sales Revenue (REVENUE): $200,000.00
  - 5000 - Operating Expenses (EXPENSE): $50,000.00
  - etc.
- ➕ Click "New Account" to create
  - Code: `1200` (unique per tenant)
  - Name: e.g., "Equipment"
  - Type: Asset / Liability / Equity / Revenue / Expense
  - Description: Optional

### 📖 Journal Tab
- View posted journal entries
- ➕ Click "New Journal Entry" to post
  - Reference: `JE-001`
  - Description: e.g., "Monthly depreciation"
  - Date: Select date
  - Lines (Debits = Credits must balance):
    1. Select debit account (e.g., "Depreciation Expense")
    2. Select credit account (e.g., "Accumulated Depreciation")
    3. Enter amount: `500.00`
    4. Click "+ Add line" to add another entry if needed
    5. System validates: `Debits == Credits` before posting
  - Click "Post Entry" → entry locked and balances updated

### 📋 Balance Sheet Tab
- View 6 KPI cards:
  - **Total Assets:** Sum of all ASSET accounts
  - **Total Liabilities:** Sum of LIABILITY accounts
  - **Total Equity:** Sum of EQUITY accounts
  - **Total Revenue:** Sum of REVENUE accounts
  - **Total Expenses:** Sum of EXPENSE accounts
  - **Net Income:** Revenue - Expenses

## 🔑 Key Features

### Debit = Credit Validation
- **Journal Entry posting enforces double-entry accounting**
- If debits ≠ credits, you'll see: "Journal entry is unbalanced: debits 500 ≠ credits 700"
- Try posting an unbalanced entry to see the validation in action

### Real-time Balance Updates
- When you post a journal entry, account balances update atomically
- Navigate to Accounts tab → balances will reflect posted entries

### Multi-Tenant Isolation
- All data filtered by `tenantId` from JWT token
- Switch workspaces → Different finance data (if multiple tenants exist)
- Admin user only sees "acme" tenant data

### Search & Filtering
- **Transactions tab:** Search by reference or description
- **Type filter:** Income, Expense, Transfer
- **Pagination:** 20 items per page, navigate with page selector

### Analytics
- **Monthly Trends:** Revenue, Expense, Profit lines
- **Top Expenses:** Pie chart showing expense distribution
- **Interactive Charts:** Hover for tooltips, click legend to toggle lines

## 🧪 API Testing (with cURL)

First, get JWT token from login:
```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@acme.com",
    "password": "Admin123!",
    "tenantSlug": "acme"
  }'

# Response: { "access_token": "eyJhbGc..." }
```

### Test Transaction API
```bash
curl -X POST http://localhost:3001/api/v1/finance/transactions \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reference": "INC-TEST",
    "type": "INCOME",
    "amount": 1000.00,
    "description": "API Test Transaction",
    "date": "2026-05-20"
  }'

# Response: { "id": "...", "reference": "INC-TEST", "amount": "1000.00", ... }
```

### Test Account Creation
```bash
curl -X POST http://localhost:3001/api/v1/finance/accounts \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "6000",
    "name": "Marketing Expense",
    "type": "EXPENSE"
  }'

# Response: { "id": "...", "code": "6000", "balance": "0" }
```

### Test Journal Entry (Must Balance!)
```bash
# First get account IDs
curl http://localhost:3001/api/v1/finance/accounts \
  -H "Authorization: Bearer YOUR_TOKEN"

# Then post journal entry
curl -X POST http://localhost:3001/api/v1/finance/journal \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reference": "JE-TEST",
    "description": "Test Journal Entry",
    "date": "2026-05-20",
    "lines": [
      {
        "debitAccountId": "ACCOUNT_ID_1",
        "amount": 500
      },
      {
        "creditAccountId": "ACCOUNT_ID_2",
        "amount": 500
      }
    ]
  }'

# If debits != credits:
# Error: "Journal entry is unbalanced: debits 500 ≠ credits 700"
```

### Get Balance Sheet
```bash
curl http://localhost:3001/api/v1/finance/reports/balance \
  -H "Authorization: Bearer YOUR_TOKEN"

# Response:
# {
#   "totalAssets": 200000,
#   "totalLiabilities": 50000,
#   "totalEquity": 100000,
#   "totalRevenue": 200000,
#   "totalExpenses": 50000,
#   "netIncome": 150000
# }
```

### Get Analytics
```bash
curl http://localhost:3001/api/v1/finance/analytics?months=12 \
  -H "Authorization: Bearer YOUR_TOKEN"

# Response includes:
# {
#   "totalRevenue": 600000,
#   "totalExpense": 300000,
#   "netProfit": 300000,
#   "monthlyTrend": [
#     { "month": "2025-06", "revenue": 50000, "expense": 25000, "profit": 25000 },
#     ...
#   ],
#   "topExpenses": [
#     { "name": "Operating", "value": 100000 },
#     ...
#   ]
# }
```

## 📱 Frontend Routes

- Login: `http://localhost:3000/login`
- Dashboard (main): `http://localhost:3000/dashboard`
- Finance: `http://localhost:3000/dashboard/finance`
  - Default tab: Dashboard
  - Tabs: Dashboard, Transactions, Accounts, Journal, Balance Sheet

## 🛠️ Troubleshooting

### Backend won't start
```bash
# Check database connection
npx prisma studio  # Should open Prisma Studio if DB is accessible

# Rebuild
npm install
npm run build:backend
npm run dev:backend
```

### Frontend shows "Unable to fetch accounts"
- ✅ Verify backend is running on port 3001
- ✅ Check browser DevTools Network tab for API errors
- ✅ Confirm JWT token in localStorage: Open Console → `localStorage.getItem('access_token')`

### Journal entry won't post
- ✅ **Debits must equal Credits** - Check amounts sum correctly
- ✅ Both debit and credit accounts must be selected
- ✅ Must have at least 2 lines (one debit, one credit)

### Accounts show $0 balance
- ✅ This is normal for newly created accounts
- ✅ Post journal entries to update balances
- ✅ Check "Journal" tab to see entries that updated balances

### Seed data didn't load
```bash
# Manually run seed
npx tsx prisma/seed.ts
```

## 📚 Documentation

- **Full API Docs:** `FINANCE_MODULE.md` (in project root)
- **Swagger UI:** http://localhost:3001/api/docs (when backend running)
- **Prisma Schema:** `prisma/schema.prisma`
- **Backend Service:** `apps/backend/src/finance/finance.service.ts`
- **Frontend Page:** `apps/frontend/app/(dashboard)/finance/page.tsx`

## ✨ What's Ready

✅ Accounts (CRUD with balance tracking)
✅ Journal Entries (Double-entry, debit=credit validation)
✅ Transactions (Income/Expense/Transfer recording)
✅ Balance Sheet (Real-time calculations)
✅ Analytics (12-month trends, expense breakdown)
✅ Multi-Tenant (Tenant isolation via JWT)
✅ JWT Auth (Protected endpoints)
✅ Responsive UI (Desktop & mobile optimized)
✅ Professional Charts (Recharts)
✅ Comprehensive Validation (Backend & frontend)

## 🎯 Next Steps

- ✅ Explore all 5 tabs
- ✅ Create a test account
- ✅ Record a transaction
- ✅ Post a journal entry (remember: debits = credits!)
- ✅ View updated balances
- ✅ Check analytics dashboard

---

**Happy accounting! 🎉**

Questions? Check `FINANCE_MODULE.md` for detailed documentation.
