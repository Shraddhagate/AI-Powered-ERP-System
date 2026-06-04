# ERP System - Final Project Report

## 1. Architectural Blueprint
The system is engineered as a modern, unified, enterprise-grade Enterprise Resource Planning (ERP) platform built on a scalable, decoupled architecture:
- **Client Tier**: A high-fidelity, responsive Single Page Application built using **Next.js 14 (App Router)**, styled with **Tailwind CSS**, and fueled by **React Query (TanStack)** for server-state caching, **Zod** for schema validations, and **Recharts** for real-time analytics.
- **Server Tier**: A modular, highly organized **NestJS** backend framework enforcing strict dependency injection, robust guards, interceptors, and DTO validations using `class-validator`.
- **Database Tier**: **PostgreSQL** managed by **Prisma ORM** for type-safe query building, transaction isolation, and schema migrations.

```mermaid
graph TD
  NextJS["Next.js 14 Frontend (App Router)"] -->|Axios REST / JWT| NestJS["NestJS Backend API"]
  NestJS -->|Prisma Client| PostgreSQL["PostgreSQL Database"]
  
  subgraph Client Tier [Client Tier]
    NextJS
    RQ["React Query Cache"]
    Zod["Zod Validation"]
    Recharts["Recharts Analytics"]
  end

  subgraph Server Tier [Server Tier]
    NestJS
    JWT["Passport JWT Guard"]
    DTO["DTO class-validator"]
    TenantInter["Tenant Interceptor"]
  end
```

---

## 2. Multi-Tenant Isolation
Security and multi-tenant data partitioning are enforced at the core of the database schema and service layers:
1. **Tenant Model**: The `Tenant` table holds the master record of each separate organization (e.g. `acme`).
2. **Schema Integration**: All major business entities (`Employee`, `Department`, `Account`, `JournalEntry`, `Transaction`, `Product`, `Supplier`, `Inventory`, `StockMovement`) contain a foreign key `tenantId` mapping to the `Tenant`.
3. **Unique Constraints**: Unique constraints are scoped per tenant (e.g. `@@unique([sku, tenantId])` on `Product`, `@@unique([code, tenantId])` on `Account`) to prevent collisions while allowing distinct tenants to use identical codes/SKUs.
4. **Token Isolation**: Upon successful login, the JWT payload embeds the user's `tenantId`. The backend extracts this token using a custom `@TenantId()` decorator, ensuring all query transactions are isolated per tenant.

---

## 3. Core Modules & Technical Frameworks

### 🏦 Finance Module (Double-Entry General Ledger)
Enforces standard accounting principles:
- **Atomic Double-Entry Transactions**: Every journal entry records balanced changes in debit and credit lines. Validations are evaluated at the service layer, throwing immediate exceptions if `Total Debits != Total Credits` within atomic database transactions.
- **Real-Time Financial Reports**: Generates real-time **Balance Sheets** and cash flow analytics detailing Assets, Liabilities, Equity, and Net Income.

### 👥 HR & Leave Management Module
Streamlines talent operations and calendar scheduling:
- **Employee Trackers**: Catalogs records, positions, salaries, check-in histories, and department hierarchies.
- **Balanced Entitlements**: Leave types define default limits. Submitting requests checks remaining balances, blocking requests that exceed safety thresholds. Approving requests automatically decrements employee balances in a synchronized database transaction.
- **Password Hash Exclusions**: All approver relations are sanitized, selecting only generic profile details to preventbcrypt password hash exposure.

### 📦 Inventory & Stock Movement Module
Ensures comprehensive supply chain visibility:
- **Catalog Management**: Provides complete SKU catalog management, price/cost mapping, and vendor relations.
- **Warehouse Audit Trail**: Logs a chronological ledger for every stock change (IN, OUT, or ADJUSTMENT) alongside dedicated reason descriptions and reference codes for full traceability.
- **AI Stockout Forecasting**: Leverages historical velocity calculations via moving average formulas to predict days until depletion and automate replenishment schedules.

---

## 4. Final Status Checklist

- [x] **Double-Entry Validation**: Balanced check enforced.
- [x] **Secure Isolation**: Strict tenant-scoped indexing applied.
- [x] **Interactive Recharts**: Dynamic lines, areas, and bars.
- [x] **100% Type-Safe**: Complete TypeScript models on client and server.
- [x] **API Resilience**: Automated input sanitization and validation.
