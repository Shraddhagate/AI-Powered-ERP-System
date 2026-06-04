# Amdox ERP — AI-Powered Cloud ERP MVP

Production-grade ERP system with multi-tenancy, 4 core modules, and AI forecasting.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) · TypeScript · Tailwind · shadcn/ui |
| Backend | NestJS · TypeScript · Passport JWT |
| Database | PostgreSQL · Prisma ORM |
| State | React Query v5 · Zustand |
| Charts | Recharts |
| Validation | Zod (frontend) · class-validator (backend) |
| Testing | Jest · @nestjs/testing |

## Project Structure

```
amdox-erp/
├── prisma/
│   ├── schema.prisma          # All entity definitions
│   └── seed.ts                # Demo data seeder
├── apps/
│   ├── backend/               # NestJS API (port 3001)
│   │   └── src/
│   │       ├── auth/          # JWT auth + multi-tenant login
│   │       ├── tenant/        # Tenant management
│   │       ├── finance/       # GL, journal entries, reports
│   │       ├── hr/            # Employees, attendance, payroll
│   │       ├── inventory/     # Products, stock, suppliers
│   │       ├── ai/            # Forecasting, insights
│   │       ├── dashboard/     # KPI aggregation
│   │       ├── prisma/        # Prisma service (global)
│   │       └── common/        # Guards, filters, interceptors
│   └── frontend/              # Next.js app (port 3000)
│       ├── app/
│       │   ├── (auth)/login/  # Login page
│       │   └── (dashboard)/   # Protected pages
│       │       ├── dashboard/ # KPI + charts
│       │       ├── finance/   # GL, journal, balance sheet
│       │       ├── hr/        # Employees + payroll
│       │       ├── inventory/ # Products + stock alerts
│       │       └── ai-insights/ # Forecast + intelligence
│       ├── components/        # Reusable UI components
│       ├── lib/               # API client, utils, validations
│       ├── stores/            # Zustand auth store
│       └── providers/         # React Query provider
└── package.json               # Monorepo workspace root
```

## Quick Start

### 1. Prerequisites

- Node.js 20+
- PostgreSQL 15+
- npm 10+

### 2. Clone and Install

```bash
git clone <repo-url> amdox-erp
cd amdox-erp
npm install
cd apps/backend && npm install
cd ../frontend && npm install
cd ../..
```

### 3. Environment Setup

```bash
cp .env.example .env
# Edit .env with your database URL and JWT secret
```

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/amdox_erp"
JWT_SECRET="your-32-char-minimum-secret-key-here"
JWT_EXPIRES_IN="7d"
```

### 4. Database Setup

```bash
# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:migrate

# Seed demo data
npm run db:seed
```

### 5. Run Development Servers

```bash
# Terminal 1 — Backend
npm run dev:backend

# Terminal 2 — Frontend
npm run dev:frontend
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api/v1
- Swagger Docs: http://localhost:3001/api/docs

### 6. Demo Login

```
URL: http://localhost:3000/login
Workspace: acme
Email: admin@acme.com
Password: Admin123!
```

**Other test accounts** (password: `User@123456`):
- Manager: `manager@acme.com` (MANAGER role)
- Employee: `employee@acme.com` (EMPLOYEE role)

---

## 🔐 Authentication & Authorization

Amdox uses **JWT-based authentication** with multi-tenant isolation.

### Features
- ✅ Email/password login with bcrypt hashing
- ✅ Automatic token injection on authenticated requests
- ✅ Role-based access control (ADMIN/MANAGER/EMPLOYEE)
- ✅ Tenant isolation at query level
- ✅ Auto-redirect on 401 (unauthorized)
- ✅ Protected routes with permission checks
- ✅ Automatic logout on expiration

### Frontend Flow
1. User navigates to `/login`
2. Enters workspace (tenant slug), email, password
3. Backend validates and returns JWT token
4. Token stored in localStorage + Zustand store
5. Subsequent requests automatically include token
6. If 401 received, user redirected to `/login`
7. Click "Sign out" to clear session

### Backend Flow
1. `POST /api/v1/auth/login` validates credentials
2. JWT generated with payload: `{ sub, email, role, tenantId }`
3. Token returned to client
4. All protected routes check JWT via `JwtAuthGuard`
5. `@Public()` decorator skips auth check
6. `@Roles(...)` decorator enforces role requirements

### Usage Examples

**Login (public endpoint)**:
```typescript
// Backend: auth.controller.ts
@Public()
@Post('login')
login(@Body() dto: LoginDto) { ... }

// Frontend: app/(auth)/login/page.tsx
const loginMutation = useMutation({
  mutationFn: authApi.login,
  onSuccess: (data) => {
    setAuth(data.accessToken, profile);
    router.push('/dashboard');
  },
});
```

**Protected route (requires JWT)**:
```typescript
// Backend: dashboard.controller.ts
@Get('summary')
@ApiBearerAuth()
getSummary(@CurrentUser() user: AuthUser) {
  return this.dashboardService.getSummary(user.tenantId);
}

// Frontend: app/(dashboard)/dashboard/page.tsx
<ProtectedRoute>
  <DashboardContent />
</ProtectedRoute>
```

**Admin-only endpoint**:
```typescript
// Backend
@Delete('users/:id')
@Roles(Role.ADMIN)
deleteUser(@Param('id') id: string) { ... }

// Frontend
const { hasRole } = useAuth();
if (hasRole(['ADMIN'])) {
  // Show admin features
}
```

**Full authentication docs**: [AUTH_IMPLEMENTATION.md](AUTH_IMPLEMENTATION.md)

---

## API Reference

### Authentication

```http
POST /api/v1/auth/login
{ "email": "admin@acme.com", "password": "Admin123!", "tenantSlug": "acme" }

POST /api/v1/auth/register
{ "firstName": "...", "lastName": "...", "email": "...", "password": "...", "tenantSlug": "acme" }

GET  /api/v1/auth/profile            # Bearer token required
```

### Finance

```http
POST   /api/v1/finance/accounts      # Create account
GET    /api/v1/finance/accounts      # Chart of accounts
POST   /api/v1/finance/journal       # Create journal entry (debit=credit enforced)
GET    /api/v1/finance/journal       # List journal entries
GET    /api/v1/finance/transactions  # Transactions list
GET    /api/v1/finance/reports/balance  # Balance summary
```

### HR

```http
POST   /api/v1/hr/employees          # Create employee
GET    /api/v1/hr/employees          # List employees
GET    /api/v1/hr/employees/:id
DELETE /api/v1/hr/employees/:id      # Soft delete (ADMIN only)
POST   /api/v1/hr/attendance/check-in
PATCH  /api/v1/hr/attendance/:id/check-out
GET    /api/v1/hr/payroll?month=1&year=2024
```

### Inventory

```http
POST   /api/v1/inventory/products    # Create product + initial stock
GET    /api/v1/inventory/products
GET    /api/v1/inventory/products/low-stock  # Reorder alerts
PATCH  /api/v1/inventory/products/:id/stock  # Update stock (ADD/SUBTRACT/SET)
POST   /api/v1/inventory/suppliers
GET    /api/v1/inventory/suppliers
```

### AI & Dashboard

```http
GET    /api/v1/ai/forecast?periods=6        # Moving average demand forecast
GET    /api/v1/ai/inventory-forecast        # Stockout predictions
GET    /api/v1/ai/insights                  # Revenue growth analysis
GET    /api/v1/dashboard/summary            # KPI aggregation
GET    /api/v1/dashboard/revenue-chart      # Chart time-series data
```

## Running Tests

```bash
cd apps/backend
npm test                    # All unit tests
npm run test:cov            # With coverage report
npm run test:watch          # Watch mode
```

### Test Coverage

| Module | Tests |
|---|---|
| Auth | Login, invalid credentials, tenant isolation, registration conflict |
| Finance | Balanced journal, unbalanced rejection, multi-line entries, balance summary |
| HR | Employee creation, duplicate code, payroll calculation, tax tiers |
| Inventory | ADD/SUBTRACT/SET stock, insufficient stock, reorder alerts, duplicate SKU |

## Key Design Decisions

### Multi-Tenancy
Every database table includes `tenantId`. All service queries are scoped by tenant, and the JWT payload carries `tenantId`. This prevents cross-tenant data leakage at the query level.

### Journal Entry Validation
The finance module enforces double-entry bookkeeping: `sum(debits) === sum(credits)` with 1-cent tolerance. The check happens in the service layer before any DB writes.

### Soft Deletes
Employees, products, users, accounts use `deletedAt` timestamps. Hard deletes are never performed on business-critical records.

### AI Forecasting
Uses a simple moving average with trend detection (no external ML service). Suitable for MVP; replace with a FastAPI ML service by swapping the `AiService` implementation.

## Adding shadcn/ui Components

```bash
cd apps/frontend
npx shadcn-ui@latest init
npx shadcn-ui@latest add button card input label select table badge
```

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Min 32 characters |
| `JWT_EXPIRES_IN` | No | Default: `7d` |
| `PORT` | No | Backend port, default `3001` |
| `NEXT_PUBLIC_API_URL` | No | Frontend API base URL |
