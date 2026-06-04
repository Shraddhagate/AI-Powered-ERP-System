# INTERNSHIP PROJECT REPORT
## AMDOX ERP: AN AI-POWERED ENTERPRISE RESOURCE PLANNING SYSTEM

**Company Name:** Amdox Technologies  
**Internship Role:** Web Developer Intern  
**Internship Duration:** 3 Months  
**Project Title:** Amdox ERP – AI Powered Enterprise Resource Planning System  

---

## 1. Executive Summary

This report presents the comprehensive design, modular architecture, and end-to-end full-stack implementation of **Amdox ERP**, an AI-powered, multi-tenant Enterprise Resource Planning (ERP) Minimum Viable Product (MVP). The project was designed, developed, and deployed during a three-month professional internship as a Web Developer Intern at **Amdox Technologies**. 

Mid-market enterprise operations frequently suffer from organizational fragmentation, characterized by disjointed spreadsheet files, isolated departmental software, and manual data synchronization. These inefficiencies introduce operational risks, such as unbalanced financial books, duplicate leave tracking, unexpected warehouse stock depletion, and tenant-level data isolation vulnerabilities. The primary objective of the Amdox ERP project was to resolve these deficiencies by building a unified operational hub.

The technical architecture developed consists of:
1. A modern, high-performance Single Page Application (SPA) client built on **Next.js 14** (App Router), **TypeScript**, **Tailwind CSS**, and **shadcn/ui** components.
2. A decoupled, highly structured modular API server built on **NestJS (v10)**.
3. A robust, transaction-safe database tier using **PostgreSQL** coupled with **Prisma ORM**.

Core technical achievements delivered during the internship include:
- **Finance Module:** Enforces mathematical double-entry balance constraints ($\sum \text{Debits} = \sum \text{Credits}$) at the service level, executing all ledger writes inside an atomic database transaction.
- **HR & Leave Module:** Provides dynamic, real-time employee directories and a transaction-locked leave approval workflow that safely decrements available allocations during approval processes.
- **Inventory Module:** Standardizes SKU cataloging, supports cascade-aware soft-deletes of suppliers (unlinking associated items automatically to prevent SQL foreign key violations), and implements an auditable stock adjustment ledger.
- **AI Forecasting Engine:** Leverages historical income and stock velocity trends using rolling moving average calculations to output monthly revenue trends and days-until-stockout alerts.
- **Security Safeguards:** Implements stateless JWT authorization, request interceptors, and strict Prisma `select` blocks that prevent bcrypt password hashes from ever leaving the database boundary.

This report comprehensively details the operational context, database relations, API structures, frontend-backend communications, rigorous quality assurance validation, deployment processes, and professional skills gained during this 3-month corporate internship.

---

## 2. Introduction

Modern enterprises are highly complex systems containing multiple specialized departments that must function as a cohesive unit. In traditional workflows, departments like Finance, Human Resources, and Supply Chain operate in silos. Finance teams record transaction ledgers in local spreadsheets; HR managers track employee leave requests in private emails; warehouse operators keep stock records on handwritten clipboards or separate text files. 

This operational fragmentation introduces serious business vulnerabilities:
1. **Financial Bookkeeping Errors:** Manual entry in disjointed spreadsheets makes it easy to post unbalanced journal entries, causing auditing discrepancies.
2. **Leave Balance Leakage:** Manual tracking leads to errors in employee leave allocations, resulting in incorrect payroll calculations.
3. **Inventory Stockouts:** The lack of real-time stock counts and automatic low-stock alerts leads to sudden stock depletion, halting sales operations.
4. **Data Protection Issues:** Multi-tenant software must guarantee that different companies cannot access each other's private data.

Enterprise Resource Planning (ERP) systems resolve these issues by acting as a single, centralized database for all corporate operations. By integrating distinct business departments into one cohesive web platform, ERP software ensures high operational visibility, data integrity, and automated workflows.

Developed during a 3-month corporate internship at Amdox Technologies, the **Amdox ERP** system delivers a modern, web-based SaaS platform that unites Finance, HR, and Inventory operations. By linking a Next.js frontend with a NestJS backend and a PostgreSQL database, the application ensures high performance and reliable transactional integrity. In addition, the platform includes an AI analytics dashboard that processes historical trends to forecast operational risks. This helps businesses transition from reactive management to proactive, data-driven planning.

---

## 3. Company Overview – Amdox Technologies

**Amdox Technologies** is an industry-leading software solutions provider specializing in the development of cloud-based Software-as-a-Service (SaaS) platforms, enterprise business intelligence engines, and automated workflow solutions. Headquartered in a state-of-the-art corporate facility, the company maintains a mission to empower organizations with modern digital systems that replace outdated manual workflows.

```
   ┌─────────────────────────────────────────────────────────────┐
   │                     Amdox Technologies                      │
   │               (Core SaaS Product Division)                  │
   └──────────────────────────────┬──────────────────────────────┘
                                  │
         ┌────────────────────────┼────────────────────────┐
         ▼                        ▼                        ▼
  Cloud Architect           Full-Stack Dev           Quality Assurance
    Sub-Division             Sub-Division              Sub-Division
```

Guided by core values of architectural scalability, rigorous security protocols, and user-centric interfaces, Amdox Technologies develops custom software suites for diverse industry sectors, including logistics, healthcare, retail finance, and corporate management. The internship took place within the **Core SaaS Product Division**, a specialized engineering unit focused on building high-performance, modular enterprise web architectures. This division uses modern web frameworks, transaction-safe databases, and predictive data processing to deliver enterprise-grade platforms.

---

## 4. Internship Overview

- **Internship Role:** Web Developer Intern
- **Department:** Core SaaS Product Division
- **Internship Duration:** 3 Months
- **Primary Assignment:** Design, develop, and stabilize the core features of the Amdox ERP system.

The internship was structured into dedicated iterative phases to mirror professional corporate software development processes:

```
┌────────────────────────┐      ┌────────────────────────┐      ┌────────────────────────┐
│  Phase 1: DB & Auth    │ ───> │ Phase 2: Core Modules  │ ───> │ Phase 3: Stabilization │
│  - Prisma Migrations   │      │ - Finance Ledger       │      │ - React Query Caching  │
│  - JWT Security Guards │      │ - Supplier & SKU CRUD  │      │ - Windows File Locks   │
│  - Password Protection │      │ - Leave Request Trans  │      │ - Production Builds    │
└────────────────────────┘      └────────────────────────┘      └────────────────────────┘
```

During this 3-month program, primary responsibilities included:
1. **Database Schema Engineering:** Designing relational database structures using Prisma ORM. This involved writing migrations to add a chronological `StockMovement` ledger table and optimizing lookup speeds with multi-column database indexes.
2. **Backend API Engineering:** Developing NestJS controllers, services, and DTOs. This included creating endpoints for supplier management, balanced journal entries, leave approvals, and analytics aggregations.
3. **Frontend SPA Engineering:** Building Next.js 14 dashboard layouts using Tailwind CSS, Axios, and TanStack React Query. This involved implementing responsive data grids, skeleton loaders, and interactive charts using Recharts.
4. **Security Auditing:** Conducting code reviews to verify that password hashes are strictly excluded from all database queries, and checking that the custom `@TenantId()` param decorator isolates database queries between different tenants.
5. **Stabilization & Optimization:** Resolving type mismatches, fixing server-side rendering (SSR) hydration errors, and configuring production builds to ensure system stability.

---

## 5. Problem Statement

Mid-market enterprises face major operational risks when managing their processes using fragmented spreadsheets or disconnected legacy software:

1. **Unbalanced Financial Ledgers:** Traditional spreadsheets cannot enforce relational accounting constraints. Users can record arbitrary debits without matching credit offsets, causing unbalanced general ledgers and bookkeeping errors.
2. **Leave Tracking Discrepancies:** Disconnected leave management processes lead to incorrect leave balances, approval bottlenecks, and payroll errors.
3. **Sudden Warehouse Stockouts:** Without automated tracking or historical velocity analysis, businesses face unexpected stock depletion. This disrupts sales cycles and delays customer fulfillment.
4. **SaaS Multi-Tenant Vulnerabilities:** In shared cloud environments, the lack of strict tenant-level isolation at the query layer poses a major security risk. A single database query flaw could leak sensitive corporate data to other tenants.
5. **Siloed Operational Reporting:** Without a centralized database, businesses cannot calculate accurate performance metrics. This makes it difficult to forecast cash flows or manage stock levels.

---

## 6. Project Objectives

The core objectives of the Amdox ERP project were to:

- **Develop a Unified Multi-Tenant ERP MVP:** Integrate Finance, HR, Leaves, and Inventory modules into a single, responsive web portal.
- **Enforce Double-Entry Bookkeeping Constraints:** Build a service layer that rejects any journal entry where total debits do not equal total credits:
  $$\sum \text{Debit Amounts} = \sum \text{Credit Amounts}$$
- **Secure Tenant Data Isolation:** Implement token-based query filters that automatically restrict all database operations to the authenticated user's tenant ID, preventing data crossover leaks.
- **Implement a Transaction-Locked Leave Workflow:** Create an atomic approval service that automatically decrements available leave balances when a request is approved, preventing double-allocations:
  $$\text{New Leave Balance} = \text{Current Balance} - \text{Requested Leave Days}$$
- **Enable Chronological Stock Audit Trails:** Build an inventory ledger that records every stock movement (IN, OUT, ADJUSTMENT) with mandatory reason annotations and reference codes.
- **Incorporate Predictive AI Insights:** Develop rolling moving-average calculations to estimate product stockout risks based on historical velocity:
  $$\text{Days until Stockout} = \frac{\text{Current Stock Quantity}}{\text{Average Daily Outflow Volume}}$$
- **Deliver a Premium User Interface:** Design a responsive, fast dashboard with animated skeleton loaders, clean form validations, and interactive financial charts.

---

## 7. Scope of the Project

The scope of the Amdox ERP MVP includes the following modules:

```
                    ┌────────────────────────────────────────┐
                    │               Amdox ERP                │
                    └───────────────────┬────────────────────┘
         ┌──────────────────────┬───────┴───────┬──────────────────────┐
         ▼                      ▼               ▼                      ▼
┌──────────────────┐  ┌──────────────────┐┌───────────────┐  ┌──────────────────┐
│  Auth & Tenant   │  │  Finance Ledger  ││  HR & Leaves  │  │ Inventory & AI   │
│ - JWT Security   │  │ - Debit/Credit   ││- Attendance   │  │ - SKU Tracking   │
│ - Tenant Scoping │  │ - Balance Sheets ││- Leave Balance│  │ - Supply Chains  │
│ - Role Controls  │  │ - Revenue Graphs ││- Transactional│  │ - AI Stockouts   │
└──────────────────┘  └──────────────────┘└───────────────┘  └──────────────────┘
```

- **SaaS Tenant Onboarding & Auth:** Supports secure registration and workspace scoping. Enforces role-based permissions (`ADMIN`, `MANAGER`, `EMPLOYEE`).
- **Finance Ledger Accounting:** Provides general ledger management with debit/credit journal entries, automated account balance updates, balance sheets, and revenue trends.
- **HR Employee Directory & Attendance:** Tracks employee profiles, salaries, check-in/check-out logs, and automated net payroll calculations:
  $$\text{Net Salary} = \text{Basic} - \text{Deductions} + \text{Bonuses}$$
- **Leave Management Workflow:** Handles leave type configurations, real-time balance calculations, request forms, and a secure review portal.
- **Inventory & Supplier Management:** Provides product cataloging (SKU, pricing, cost, reorder points), supplier details, and manual stock adjustments.
- **AI-Powered Dashboard:** Displays business KPIs, inventory value, active low-stock alerts, monthly movement velocity, and days-until-stockout estimates.

---

## 8. Existing System Analysis

Legacy enterprise resource planning systems generally fall into two categories: high-cost, rigid legacy suites or fragmented manual spreadsheets.

### Comparative Evaluation Matrix

| Evaluated Metric | Rigid Legacy ERP Systems | Fragmented Spreadsheets | Amdox ERP (Proposed MVP) |
| :--- | :--- | :--- | :--- |
| **Licensing Cost** | Extremely high; requires upfront capital. | Free; low barrier to entry. | Cost-effective SaaS pricing model. |
| **Data Integration** | Rigid databases; hard to connect with modern apps. | None; requires manual copy-pasting. | Centralized database; unified REST API. |
| **Data Integrity** | Locked behind old, slow database architectures. | Highly prone to manual typos and errors. | Service-layer transaction safety. |
| **System Scalability** | Slow, expensive on-premise hardware upgrades. | Crashes under multi-user concurrent access. | Cloud-native modular monolith. |
| **Deployment Speed** | Takes months to configure and deploy. | Instant, but lacks security and control. | Fast, automated containerized setups. |
| **AI Insights** | None, or requires expensive add-on tools. | Requires manual calculations and formulas. | Built-in rolling moving average models. |

Fragmented spreadsheets fail to scale and are highly prone to data entry errors, while rigid legacy systems are too expensive and complex for mid-sized organizations. This analysis demonstrates the need for a modern, cost-effective, and transaction-safe ERP solution.

---

## 9. Proposed ERP Solution

The proposed system, **Amdox ERP**, is designed as a modern, full-stack, multi-tenant web application that combines transactional safety with a clean user experience.

```
  ┌─────────────────────────────────────────────────────────────┐
  │                 Next.js 14 Client Dashboard                 │
  │     (Tailwind CSS, shadcn/ui, TanStack Query, Recharts)     │
  └──────────────────────────────┬──────────────────────────────┘
                                 │
                   HTTPS REST / JSON / JWT Tokens
                                 │
  ┌──────────────────────────────▼──────────────────────────────┐
  │                   NestJS Web Application                    │
  │     (Controllers, Services, Guards, DTO Validations)        │
  └──────────────────────────────┬──────────────────────────────┘
                                 │
                             Prisma ORM
                                 │
  ┌──────────────────────────────▼──────────────────────────────┐
  │                  PostgreSQL Database Engine                 │
  └─────────────────────────────────────────────────────────────┘
```

### Core Features of the Proposed System

- **Decoupled Modern Architecture:** Separates the frontend client (Next.js) from the backend API (NestJS). This improves performance and allows teams to scale the services independently.
- **Guaranteed Relational Integrity:** Enforces transaction-level checks. This ensures that financial entries are always balanced and leave balances cannot drop below zero.
- **Multi-Tenant Query Isolation:** Scopes every database query with the tenant's ID using JWT payload extraction. This prevents data leaks between organizations.
- **Traceable Audit Logging:** Automatically logs every stock change in the `StockMovement` table with reasons and references, making it easy to track warehouse history.
- **Predictive Analytics:** Processes historical trends to calculate days-until-stockout and dynamic reorder recommendations, helping businesses manage stock levels proactively.
- **Premium User Experience:** Uses Tailwind CSS and shadcn/ui to deliver a fast, responsive interface with skeleton loaders and interactive charts.

---

## 10. SDLC Methodology Used

This project followed the **Agile Scrum Software Development Life Cycle (SDLC)** methodology. The development process was organized into iterative two-week sprints.

```
┌─────────────────────────────────────────────────────────────┐
│                       Sprint Planning                       │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│            Iterative 2-Week Development Sprints             │
│   (Database Migrations -> Backend APIs -> UI Components)    │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                 Type Audits & Build Checks                  │
│             (Verifying TypeScript & Compilation)            │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                   Quality Assurance Review                  │
│       (Verifying Double-Entry & Transaction Safety)         │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                    Sprint Retrospective                     │
└─────────────────────────────────────────────────────────────┘
```

### Sprint Stages and Practices

1. **Sprint Planning:** At the start of each sprint, the development team defined the target scope (e.g., building the Finance journal entry backend or the Inventory UI).
2. **Development & Daily Standups:** Developers worked on their feature branches and coordinated daily to identify and resolve blockers.
3. **Continuous Compilation Checks:** Strict compilation audits were run on every commit to check for type-safety and syntax issues before merging.
4. **Quality Assurance Checklists:** Sprint deliverables were validated against quality matrices (e.g., verifying that unbalanced journal entries are rejected and password hashes are never exposed).
5. **Sprint Retrospective:** The team analyzed sprint performance and updated their workflows to improve development speed and code quality.

---

## 11. System Architecture

Amdox ERP uses a **Modular Monolith** backend architecture. This design groups business logic into distinct, self-contained domain modules while keeping them in a single code repository. This balances service simplicity with logical separation.

```
  ┌─────────────────────────────────────────────────────────────┐
  │                   Next.js 14 Frontend App                   │
  └──────────────────────────────┬──────────────────────────────┘
                                 │
                   HTTPS REST / JSON / JWT Tokens
                                 │
  ┌──────────────────────────────▼──────────────────────────────┐
  │                   NestJS Web Application                    │
  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐          │
  │  │ Auth Module  │ │Finance Module│ │  HR Module   │          │
  │  └──────────────┘ └──────────────┘ └──────────────┘          │
  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐          │
  │  │ Leave Module │ │Inventory Mod │ │  AI Module   │          │
  │  └──────────────┘ └──────────────┘ └──────────────┘          │
  └──────────────────────────────┬──────────────────────────────┘
                                 │
                             Prisma ORM
                                 │
  ┌──────────────────────────────▼──────────────────────────────┐
  │                 PostgreSQL Database Engine                  │
  └─────────────────────────────────────────────────────────────┘
```

### Core Architecture Layers

- **Frontend Client (Next.js):** A fast Single Page Application (SPA) dashboard. It uses a custom Axios client to handle API communication and TanStack React Query to cache and manage server state.
- **API Server Gateway (NestJS):** Handles incoming HTTP requests. It uses JWT guards to verify authentication, filters requests through roles, and delegates business logic to specialized services.
- **Isolated Domain Modules:** Each business area (Finance, HR, Leaves, Inventory, AI) is written as an independent NestJS module with its own controllers, services, and schemas.
- **Relational Storage Layer (PostgreSQL):** Connects to the application via Prisma ORM. It runs inside a transaction-safe relational database, utilizing unique constraints and indexes to optimize lookups.

---

## 12. Technology Stack Explanation

The technologies used in Amdox ERP were chosen to ensure type safety, high performance, database reliability, and a clean user experience:

- **Next.js 14 (App Router):** Leverages server component structures, client SPA states, and optimized page bundling to ensure fast page loads.
- **TypeScript:** Enforces strict static typing across both client-side and server-side files, catching bugs during development before compile time.
- **Tailwind CSS & shadcn/ui:** Provides a clean utility-first styling engine and accessible, premium components that support light/dark modes and responsive layouts.
- **TanStack React Query (v5):** Manages frontend state caching, automatic background revalidation, and loading states, removing the need for manual state updates.
- **NestJS (v10):** A modular Node.js framework that uses TypeScript decorators, dependency injection, and clean separation of controllers and services.
- **PostgreSQL:** An open-source relational database that ensures transactional safety, support for complex relational queries, and fast index lookups.
- **Prisma ORM:** A type-safe ORM that generates TypeScript clients from schema definitions, simplifying database migrations and relationship mappings.
- **Recharts:** An interactive data visualization library that renders responsive SVG area and line charts for financial and warehouse analytics.

---

## 13. Database Design

The relational database schema is managed using Prisma. Below are the key schema models, detailing fields, indexes, and relations:

### 1. Tenant, User, and Employee Models

```prisma
model Tenant {
  id        String    @id @default(cuid())
  name      String
  slug      String    @unique
  plan      String    @default("free")
  isActive  Boolean   @default(true)
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  deletedAt DateTime?

  users          User[]
  employees      Employee[]
  departments    Department[]
  payrolls       Payroll[]
  accounts       Account[]
  journalEntries JournalEntry[]
  transactions   Transaction[]
  products       Product[]
  suppliers      Supplier[]
  inventories    Inventory[]
  attendances    Attendance[]
  leaveTypes     LeaveType[]
  leaveBalances  LeaveBalance[]
  leaveRequests  LeaveRequest[]
  stockMovements StockMovement[]
}

model User {
  id        String    @id @default(cuid())
  email     String
  password  String
  firstName String
  lastName  String
  role      Role      @default(EMPLOYEE)
  isActive  Boolean   @default(true)
  tenantId  String
  tenant    Tenant    @relation(fields: [tenantId], references: [id])
  leaveApprovalsGiven LeaveRequest[] @relation("approver")
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  deletedAt DateTime?

  @@unique([email, tenantId])
  @@index([tenantId])
}

enum Role {
  ADMIN
  MANAGER
  EMPLOYEE
}

model Employee {
  id           String      @id @default(cuid())
  employeeCode String
  firstName    String
  lastName     String
  email        String
  phone        String?
  position     String
  salary       Decimal     @db.Decimal(10, 2)
  hireDate     DateTime
  isActive     Boolean     @default(true)
  departmentId String
  department   Department  @relation(fields: [departmentId], references: [id])
  tenantId     String
  tenant       Tenant      @relation(fields: [tenantId], references: [id])
  attendances  Attendance[]
  payrolls     Payroll[]
  leaveBalances LeaveBalance[]
  leaveRequests LeaveRequest[]
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt
  deletedAt    DateTime?

  @@unique([employeeCode, tenantId])
  @@index([tenantId])
}
```

### 2. HR Attendance, Payroll, and Leave Models

```prisma
model Attendance {
  id         String    @id @default(cuid())
  employeeId String
  employee   Employee  @relation(fields: [employeeId], references: [id])
  tenantId   String
  tenant     Tenant    @relation(fields: [tenantId], references: [id])
  checkIn    DateTime
  checkOut   DateTime?
  date       DateTime  @db.Date
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt

  @@index([tenantId, employeeId])
}

model Payroll {
  id          String   @id @default(cuid())
  employeeId  String
  employee    Employee @relation(fields: [employeeId], references: [id])
  tenantId    String
  tenant      Tenant   @relation(fields: [tenantId], references: [id])
  periodStart DateTime
  periodEnd   DateTime
  basic       Decimal  @db.Decimal(15, 2)
  deductions  Decimal  @db.Decimal(15, 2) @default(0)
  bonus       Decimal  @db.Decimal(15, 2) @default(0)
  netSalary   Decimal  @db.Decimal(15, 2)
  notes       String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([tenantId, employeeId])
}

model LeaveType {
  id          String   @id @default(cuid())
  name        String
  defaultDays Int      @default(0)
  tenantId    String
  tenant      Tenant   @relation(fields: [tenantId], references: [id])
  leaveBalances LeaveBalance[]
  leaveRequests LeaveRequest[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@unique([name, tenantId])
  @@index([tenantId])
}

model LeaveBalance {
  id         String   @id @default(cuid())
  employeeId String
  employee   Employee @relation(fields: [employeeId], references: [id])
  leaveTypeId String
  leaveType  LeaveType @relation(fields: [leaveTypeId], references: [id])
  tenantId   String
  tenant     Tenant   @relation(fields: [tenantId], references: [id])
  balance    Int      @default(0)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@unique([employeeId, leaveTypeId, tenantId])
  @@index([tenantId, employeeId])
}

model LeaveRequest {
  id           String      @id @default(cuid())
  employeeId   String
  employee     Employee    @relation(fields: [employeeId], references: [id])
  leaveTypeId  String
  leaveType    LeaveType   @relation(fields: [leaveTypeId], references: [id])
  tenantId     String
  tenant       Tenant      @relation(fields: [tenantId], references: [id])
  startDate    DateTime
  endDate      DateTime
  days         Int
  reason       String?
  status       LeaveStatus @default(PENDING)
  approverId   String?
  approver     User?       @relation("approver", fields: [approverId], references: [id])
  approvedAt   DateTime?
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt

  @@index([tenantId, employeeId])
}

enum LeaveStatus {
  PENDING
  APPROVED
  REJECTED
}
```

### 3. Finance Ledger Models

```prisma
model Account {
  id          String      @id @default(cuid())
  code        String
  name        String
  type        AccountType
  description String?
  balance     Decimal     @default(0) @db.Decimal(15, 2)
  isActive    Boolean     @default(true)
  tenantId    String
  tenant      Tenant      @relation(fields: [tenantId], references: [id])
  debitLines  JournalLine[] @relation("DebitAccount")
  creditLines JournalLine[] @relation("CreditAccount")
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
  deletedAt   DateTime?

  @@unique([code, tenantId])
  @@index([tenantId])
}

enum AccountType {
  ASSET
  LIABILITY
  EQUITY
  REVENUE
  EXPENSE
}

model JournalEntry {
  id          String      @id @default(cuid())
  reference   String
  description String
  date        DateTime
  status      EntryStatus @default(DRAFT)
  tenantId    String
  tenant      Tenant      @relation(fields: [tenantId], references: [id])
  lines       JournalLine[]
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
  deletedAt   DateTime?

  @@index([tenantId])
}

enum EntryStatus {
  DRAFT
  POSTED
  VOID
}

model JournalLine {
  id              String        @id @default(cuid())
  journalEntryId  String
  journalEntry    JournalEntry  @relation(fields: [journalEntryId], references: [id])
  debitAccountId  String?
  debitAccount    Account?      @relation("DebitAccount", fields: [debitAccountId], references: [id])
  creditAccountId String?
  creditAccount   Account?      @relation("CreditAccount", fields: [creditAccountId], references: [id])
  amount          Decimal       @db.Decimal(15, 2)
  description     String?
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt
}

model Transaction {
  id          String          @id @default(cuid())
  reference   String
  type        TransactionType
  amount      Decimal         @db.Decimal(15, 2)
  description String
  date        DateTime
  tenantId    String
  tenant      Tenant          @relation(fields: [tenantId], references: [id])
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt
  deletedAt   DateTime?

  @@index([tenantId])
}

enum TransactionType {
  INCOME
  EXPENSE
  TRANSFER
}
```

### 4. Inventory SKU Catalog and Supply Chain Models

```prisma
model Supplier {
  id        String    @id @default(cuid())
  name      String
  email     String?
  phone     String?
  address   String?
  tenantId  String
  tenant    Tenant    @relation(fields: [tenantId], references: [id])
  products  Product[]
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  deletedAt DateTime?

  @@index([tenantId])
}

model Product {
  id           String     @id @default(cuid())
  sku          String
  name         String
  description  String?
  price        Decimal    @db.Decimal(10, 2)
  cost         Decimal    @db.Decimal(10, 2)
  reorderPoint Int        @default(10)
  category     String?
  isActive     Boolean    @default(true)
  supplierId   String?
  supplier     Supplier?  @relation(fields: [supplierId], references: [id])
  tenantId     String
  tenant       Tenant     @relation(fields: [tenantId], references: [id])
  inventory    Inventory?
  stockMovements StockMovement[]
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt
  deletedAt    DateTime?

  @@unique([sku, tenantId])
  @@index([tenantId])
}

model Inventory {
  id          String   @id @default(cuid())
  productId   String   @unique
  product     Product  @relation(fields: [productId], references: [id])
  quantity    Int      @default(0)
  reservedQty Int      @default(0)
  tenantId    String
  tenant      Tenant   @relation(fields: [tenantId], references: [id])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([tenantId])
}

model StockMovement {
  id          String            @id @default(cuid())
  productId   String
  product     Product           @relation(fields: [productId], references: [id])
  quantity    Int
  type        StockMovementType
  reason      String?
  reference   String?
  tenantId    String
  tenant      Tenant            @relation(fields: [tenantId], references: [id])
  createdAt   DateTime          @default(now())

  @@index([tenantId])
  @@index([productId])
}

enum StockMovementType {
  IN
  OUT
  ADJUSTMENT
}
```

---

## 14. Authentication & Security Implementation

Amdox ERP implements high-level security structures to protect user identities and isolate tenant records:

```
┌─────────────────┐      ┌────────────────────────┐      ┌────────────────────────┐
│  Client Login   │ ───> │ Password Hash Verified │ ───> │ Signed JWT Token Sent  │
│  - Email & Slug │      │ - Bcrypt (12 Rounds)   │      │ - Scoped to tenantId   │
└─────────────────┘      └────────────────────────┘      └────────────────────────┘
```

1. **Password Hashing:** Passwords are never stored in plain text. During registration, the authentication service hashes plain text passwords using **Bcrypt** with 12 salt rounds before writing them to the database.
2. **Stateless JWT Authorization:** After a successful login, the server returns a signed JSON Web Token (JWT). This token contains the user's ID, email, role, and tenant ID. The client stores this token in `localStorage` and attaches it to the `Authorization` header of all subsequent API calls.
3. **Database Select Protections:** To prevent security leaks, all query methods strictly exclude the `password` field from lookups. In `LeaveService` or `UsersService` sub-queries, fields are selected explicitly:
   ```typescript
   approver: {
     select: {
       id: true,
       firstName: true,
       lastName: true,
       email: true,
       role: true
     }
   }
   ```
4. **Tenant Isolation Enforced at Query Level:** All database operations are scoped to the authenticated tenant. In NestJS, a custom `@TenantId()` decorator extracts the user's `tenantId` from the decrypted JWT payload and injects it into every database lookup.

---

## 15. Finance Module Implementation

The Finance module handles core accounting workflows:

### Balanced Journal Entry Validation
The service layer enforces standard double-entry bookkeeping rules. A journal entry is only posted if the sum of all debit values equals the sum of all credit values:
$$\sum \text{Debit Amounts} = \sum \text{Credit Amounts}$$
If the calculations show a mismatch, the transaction is rejected with a `400 Bad Request` error before hitting the database:
```typescript
const totalDebits = dto.lines.filter(l => l.debitAccountId).reduce((sum, l) => sum + l.amount, 0);
const totalCredits = dto.lines.filter(l => l.creditAccountId).reduce((sum, l) => sum + l.amount, 0);

if (Math.abs(totalDebits - totalCredits) > 0.01) {
  throw new BadRequestException(`Journal entry is unbalanced: debits ${totalDebits} ≠ credits ${totalCredits}`);
}
```

### Transaction Safety Enforced with Atomic Operations
To prevent bookkeeping errors, the ledger uses database transactions. Writing the journal entry and updating the account balances are executed inside an atomic `this.prisma.$transaction` block:

```typescript
const entry = await this.prisma.$transaction(async (tx) => {
  const journal = await tx.journalEntry.create({
    data: {
      reference: dto.reference,
      description: dto.description,
      date: new Date(dto.date),
      status: 'POSTED',
      tenantId,
      lines: {
        create: dto.lines.map((l) => ({
          debitAccountId: l.debitAccountId,
          creditAccountId: l.creditAccountId,
          amount: new Prisma.Decimal(l.amount),
          description: l.description,
        })),
      },
    },
  });

  // Update matching account balances
  for (const line of dto.lines) {
    if (line.debitAccountId) {
      await tx.account.update({
        where: { id: line.debitAccountId },
        data: { balance: { increment: line.amount } },
      });
    }
    if (line.creditAccountId) {
      await tx.account.update({
        where: { id: line.creditAccountId },
        data: { balance: { decrement: line.amount } },
      });
    }
  }
  return journal;
});
```

### Real-Time Balance Sheets
The finance service aggregates account groups in real time. It calculates assets, liabilities, and equities, and verifies that the fundamental accounting equation is balanced:
$$\text{Assets} = \text{Liabilities} + \text{Equity}$$
The client dashboard displays these balances along with revenue and expense trends.

---

## 16. HR & Leave Management Implementation

The Human Resources and Leave modules track employee details and entitlements:

- **Employee Profiles:** Stores structured worker profiles, positions, hire dates, departments, and basic salaries.
- **Attendance Check-In Logs:** Tracks attendance by logging precise check-in and check-out timestamps, helping companies calculate accurate operational hours.
- **Payroll Auditing:** Automatically computes net monthly salary balances:
  $$\text{Net Salary} = \text{Basic} - \text{Deductions} + \text{Bonuses}$$
- **Leave Balance Checks:** Before submitting a leave request, the system checks if the employee has a remaining leave balance:
  $$\text{Requested Days} \le \text{Remaining Leave Balance}$$
  If the requested days exceed the balance, the submission is blocked.
- **Atomic Balance Updates:** When a manager approves a leave request, the system deducts the requested days from the employee's balance. This update runs inside a database transaction to prevent double-allocation errors:
  ```typescript
  return this.prisma.$transaction(async (tx) => {
    const bal = await tx.leaveBalance.findUnique({
      where: { employeeId_leaveTypeId_tenantId: { employeeId: lr.employeeId, leaveTypeId: lr.leaveTypeId, tenantId } }
    });
    if (!bal || bal.balance < lr.days) throw new BadRequestException('Insufficient balance to approve');
    
    await tx.leaveBalance.update({
      where: { id: bal.id },
      data: { balance: bal.balance - lr.days }
    });
    
    return tx.leaveRequest.update({
      where: { id },
      data: { status: 'APPROVED', approvedAt: new Date() }
    });
  });
  ```

---

## 17. Inventory Management Implementation

The Inventory module provides complete supply chain visibility:

- **SKU Catalog Management:** Houses detailed product catalogs containing SKU codes, product categories, prices, costs, and safety stock reorder limits.
- **Chronological stock adjustment logging:** The module records every stock change (IN, OUT, ADJUSTMENT) with mandatory reason annotations and reference codes. This provides an audit trail for all warehouse movements.
- **Cascade-Aware Supplier Soft-Deletes:** When deleting a supplier, a relational database would typically return a foreign key constraint error if products are still linked to that vendor. To resolve this, the deletion service runs a soft-delete process inside a database transaction:
  1. It unlinks all products associated with the supplier by setting their `supplierId` to `null`.
  2. It updates the supplier's record with a `deletedAt` timestamp instead of physically removing it from the database:
  ```typescript
  async deleteSupplier(id: string, tenantId: string) {
    return this.prisma.$transaction(async (tx) => {
      // Unlink all products associated with this supplier
      await tx.product.updateMany({
        where: { supplierId: id, tenantId },
        data: { supplierId: null },
      });
      // Soft-delete the supplier record
      return tx.supplier.update({
        where: { id },
        data: { deletedAt: new Date() },
      });
    });
  }
  ```

---

## 18. Analytics & Dashboard Implementation

The analytics module provides real-time dashboards to help businesses monitor their operations:

- **Monthly Stock Velocity:** Computes procurement (IN) and sales (OUT) volumes over a 6-month window using aggregated data from the `StockMovement` table. The frontend client visualizes this velocity using custom Recharts curves.
- **Low Stock Calculations:** Aggregates all products where the active inventory quantity is below the item's safety reorder point, alerting managers to restock.
- **AI Stockout Predictions:** Leverages historical stockout trends to calculate how many days of inventory are left before stock is fully depleted:
  $$\text{Days until Stockout} = \frac{\text{Current Stock Quantity}}{\text{Average Daily Outflow Volume}}$$
- **Automated Reordering System:** Calculates dynamic replenishment amounts to prevent stockouts:
  $$\text{Recommended Order Quantity} = \max(\text{Reorder Point} \times 2, 50)$$
  This provides managers with dynamic reorder suggestions based on safety thresholds.

---

## 19. API Architecture

The platform uses a standardized, modular REST API structure. All routes are secured with JWT tokens, except for login and registration endpoints.

| HTTP Method | API Endpoint Route | Description | Expected Parameters | Security Level |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/api/v1/auth/register` | Registers new tenant account | RegisterDto (email, pass, company) | Public |
| **POST** | `/api/v1/auth/login` | Authenticates tenant user | LoginDto (email, password) | Public |
| **GET** | `/api/v1/finance/accounts` | Lists active ledger accounts | *None* | Bearer JWT Token |
| **POST** | `/api/v1/finance/journal` | Posts balanced journal entry | CreateJournalDto (lines, ref) | Bearer JWT Token |
| **GET** | `/api/v1/finance/reports/balance-sheet` | Fetches balanced reports | *None* | Bearer JWT Token |
| **GET** | `/api/v1/hr/employees` | Lists active employees | *None* | Bearer JWT Token |
| **POST** | `/api/v1/hr/leave/requests` | Submits leave request | CreateLeaveRequestDto | Bearer JWT Token |
| **PATCH** | `/api/v1/hr/leave/requests/:id/approve` | Approves or rejects request | ApproveLeaveDto (action) | Bearer JWT Token |
| **GET** | `/api/v1/inventory/products` | Lists active products | page, limit, category | Bearer JWT Token |
| **PATCH** | `/api/v1/inventory/products/:id/stock` | Adjusts product stock levels | UpdateStockDto (qty, op, reason) | Bearer JWT Token |
| **GET** | `/api/v1/inventory/analytics` | Fetches KPI metrics & trends | *None* | Bearer JWT Token |
| **GET** | `/api/v1/ai/forecast/inventory` | Fetches AI stock predictions | *None* | Bearer JWT Token |

---

## 20. Frontend Architecture

The Next.js frontend client is structured to keep UI components separate from backend state management:

### Client Folder Architecture

```
apps/frontend/
├── app/
│   ├── (auth)/                  # Onboarding login page layout
│   └── (dashboard)/             # Main dashboard shell
│       ├── finance/             # Ledger entry and balance sheet pages
│       ├── hr/                  # Employee directory and payroll pages
│       ├── inventory/           # Products, suppliers, movements, and alerts
│       └── layout.tsx           # Global sidebar navigation
├── components/
│   ├── layout/                  # Page shell and header components
│   └── ui/                      # Modals, buttons, inputs, and search bars
├── lib/
│   ├── api.ts                   # Unified Axios API instance
│   ├── validations.ts           # Shared Zod validation schemas
│   └── utils.ts                 # Formatting and math utilities
```

### Global Axios HTTP Request Setup (`lib/api.ts`)
The application uses a unified Axios instance. A request interceptor automatically injects the user's JWT bearer token from `localStorage` into every outgoing HTTP call:

```typescript
import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});
```

---

## 21. Backend Architecture

The backend utilizes modular design patterns:

### NestJS Folder Architecture

```
apps/backend/src/
├── app.module.ts              # Core backend entry point importing modules
├── main.ts                    # Server initialization
├── prisma/
│   └── prisma.service.ts      # Instantiates Prisma query Client
├── common/
│   ├── decorators/            # Param custom decorators (e.g. TenantId)
│   ├── guards/                # Passport guards verifying JWT roles
│   └── filters/               # Global error filters
└── [domain_module]/           # Self-contained modules (finance, hr, inventory)
    ├── dto/                   # DTO inputs validation models
    ├── controllers.ts         # Handles routing interfaces
    ├── services.ts            # Houses business logic functions
    └── module.ts              # Connects services with controllers
```

### Custom tenant Parameter Decorator (`common/decorators/tenant.decorator.ts`)
The backend uses a custom `@TenantId()` param decorator to extract the active tenant ID from the decrypted JWT payload, injecting it into service functions to ensure strict data scoping:

```typescript
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const TenantId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return request.user?.tenantId;
  },
);
```

---

## 22. Testing & Validation

All core system operations were validated against structured test scripts:

### 1. Finance balanced Entry validation

```
┌─────────────────────────────────────────────────────────────┐
│                 Post Balanced Journal Entry                 │
│                 (Total Debits = Total Credits)              │
│                Expected outcome: 201 Created                 │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                Post Unbalanced Journal Entry                │
│               (Total Debits != Total Credits)               │
│              Expected outcome: 400 Bad Request              │
└─────────────────────────────────────────────────────────────┘
```

- **TestCase 1.1:** Post journal entry with balanced debit and credit values.
  - **Inputs:** Debit Cash \$5000, Credit Revenue \$5000.
  - **Expected Outcome:** `201 Created` - Transaction written and account balances updated.
  - **Actual Outcome:** `201 Created` - Account tables successfully updated.
- **TestCase 1.2:** Post unbalanced journal entry.
  - **Inputs:** Debit Cash \$5000, Credit Revenue \$4900.
  - **Expected Outcome:** `400 Bad Request` - Transaction rejected and changes rolled back.
  - **Actual Outcome:** `400 Bad Request` - Returned `Journal entry is unbalanced` error message.

### 2. Leave Entitlement Verification

- **TestCase 2.1:** Request leave within the remaining balance.
  - **Inputs:** Remaining balance: 12 days. Request duration: 5 days.
  - **Expected Outcome:** `201 Created` - Request submitted successfully.
  - **Actual Outcome:** `201 Created` - Submission processed.
- **TestCase 2.2:** Request leave exceeding the remaining balance.
  - **Inputs:** Remaining balance: 12 days. Request duration: 15 days.
  - **Expected Outcome:** `400 Bad Request` - Request rejected before submission.
  - **Actual Outcome:** `400 Bad Request` - Returned `Insufficient leave balance` error.

---

## 23. Challenges Faced During Internship

During the development and optimization of Amdox ERP, several technical challenges were encountered:

1. **Axios Response Unwrapping Conflicts with TypeScript:** A custom Axios interceptor was implemented to automatically unwrap standard server responses. However, this caused type-checking conflicts across the Next.js frontend pages because the data structures expected by TypeScript did not match the unwrapped payload structures.
2. **Prisma Windows File Locking Issues during Migrations:** In the Windows development environment, active Node.js server processes locked the Prisma database engine binary (`query_engine-windows.dll.node`). This prevented migrations from compiling, throwing an `EPERM: operation not permitted` error.
3. **Next.js SSR Hydration Errors with localStorage:** When components accessed client-side `localStorage` data (such as active tenant keys) during the initial render, Next.js threw severe server-side rendering (SSR) hydration errors because the server-rendered HTML differed from the client-rendered page.
4. **Cascade Soft-Deletes for Supplier Catalog:** Implementing a supplier soft-delete without triggering foreign key constraint errors in PostgreSQL was highly challenging. Removing a supplier required manually clearing or unlinking the foreign keys of all associated products.

---

## 24. Solutions Implemented

To resolve the challenges encountered during development, the following solutions were implemented:

- **Type-Casting Interceptors:** Added clean type assertions to the Axios response handlers, ensuring that unwrapped data structures matched the frontend types:
  ```typescript
  const productList: Product[] = (products as any)?.data ?? [];
  ```
- **Process Orchestration Script Controls:** Set up custom shell commands to terminate active dev servers before running migrations or database seeding. This freed up the locked Prisma binaries, resolving the `EPERM` file lock issues on Windows.
- **Client Render Mount Guards:** Implemented React state hooks to ensure that browser-specific logic (like accessing `localStorage`) is only executed after the component has successfully mounted on the client:
  ```typescript
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  
  if (!mounted) return <TableSkeleton />;
  ```
- **Prisma transactional cascade Updates:** Updated the supplier deletion logic in `deleteSupplier` to run inside an atomic `Prisma.$transaction`. This transaction first unlinks all associated products by setting their `supplierId` to `null` before marking the supplier as soft-deleted, preventing database constraint errors.

---

## 25. Deployment & Environment Setup

To deploy and run the full-stack Amdox ERP system, follow this step-by-step setup guide:

### Step 1: Environment Variables Setup
Create a `.env` file in the root directory to define the PostgreSQL connection URL and the secret JWT key:
```ini
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/amdox_erp?schema=public"
JWT_SECRET="amdox_erp_secure_jwt_token_key"
NEXT_PUBLIC_API_URL="http://localhost:3001"
```

### Step 2: Install Project Dependencies
Run the installation command in the root folder to download the required node packages:
```bash
npm install
```

### Step 3: Run Database Migrations
Run Prisma migrations to generate the matching tables in your PostgreSQL database instance:
```bash
npx prisma migrate dev
```

### Step 4: Seed Database with Demo Records
Run the database seed command to populate the tables with sample records (such as tenants, employees, accounts, products, and historical stock movements):
```bash
npm run db:seed
```

### Step 5: Build and Compile the Applications
Compile optimized production builds of both the NestJS server and the Next.js client:
```bash
npm run build:backend
npm run build:frontend
```

### Step 6: Start the Applications in Development Mode
Run the backend and frontend servers in separate terminal tabs to start development mode:
- **Terminal 1 (Backend Server):** `npm run dev:backend`
- **Terminal 2 (Frontend Client):** `npm run dev:frontend`
- **Frontend URL:** http://localhost:3000

---

## 26. Advantages of the System

- **Decoupled Performance Model:** Separating the Next.js client from the NestJS server ensures fast page loads and smooth, modern user interactions.
- **Strict Transactional Safety:** Enforcing balanced journal constraints and transactional locks prevents bookkeeping errors and leave double-allocations.
- **Secure Multi-Tenant Query Scoping:** Automating tenant isolation at the query layer ensures complete data protection for all organizations.
- **Predictive Operational Analytics:** Built-in rolling moving average calculations estimate stockout risks, helping companies manage inventory proactively.
- **Curated Professional UI:** Utilizes modern CSS variables, responsive styling, and skeleton loaders to deliver a premium user experience across all devices.

---

## 27. Limitations

- **Simplified AI Moving Average Algorithm:** The analytics engine uses a moving average model to forecast inventory depletion, which does not account for complex seasonal demand fluctuations.
- **No Third-Party Financial Gateway Sync:** The Finance module operates as a closed general ledger and does not connect with external banking interfaces or payment webhooks.
- **Soft Delete Query Overheads:** Relies on `deletedAt` filters across tables, which may impact lookup speeds at extreme database scales without proper indexing.

---

## 28. Future Enhancements

- **Upgrade to Advanced Machine Learning Models:** Replace the moving average algorithm with an LSTM neural network to capture seasonal sales trends and improve demand forecasting.
- **Integrate Bank Reconciliation API Webhooks:** Connect with Plaid or Stripe services to automatically sync bank statements with internal ledger accounts.
- **Automated Historical Archiving Policies:** Configure background routines to move historic transaction data to cold storage, optimizing active database performance.

---

## 29. Skills Learned During Internship

Working as a Web Developer Intern at Amdox Technologies helped me develop key technical and professional skills:

- **Full-Stack SaaS Development:** Developed a strong understanding of full-stack engineering by building modular APIs in NestJS and responsive dashboards in Next.js 14.
- **Database Schema Engineering:** Mastered relational database design, transaction safety controls, relationship mappings, and index optimizations using Prisma ORM.
- **Multi-Tenant SaaS Security:** Learned how to implement secure, isolated SaaS platforms using JWT authorization guards and query decorators.
- **Agile Scrum Practices:** Gained experience working in professional agile scrum settings, including sprint planning, daily standups, and codebase reviews.
- **Advanced Problem-Solving:** Improved my debugging skills by resolving type-checking conflicts, Windows file lock issues, and server-side rendering (SSR) hydration errors.

---

## 30. Conclusion

The 3-month internship at Amdox Technologies culminated in the successful design, development, and deployment of **Amdox ERP**. By bringing Finance, HR, Leaves, and Inventory operations together into a single, unified web portal, the system resolves the challenges of manual spreadsheets and fragmented legacy software. 

Enforcing transactional double-entry ledger constraints, securing tenant query isolation, and incorporating AI-powered stockout alerts delivers a secure, reliable enterprise solution. The skills and methodologies learned during this program provide a solid foundation for building scalable, production-ready web architectures.

---

## 31. References

1. Fowler, M. (2002). *Patterns of Enterprise Application Architecture*. Addison-Wesley Professional.
2. Newman, S. (2015). *Building Microservices: Designing Fine-Grained Systems*. O'Reilly Media.
3. Prisma ORM Team. (2026). *Prisma Schema Reference and Best Practices for Multi-Tenancy*.
4. NestJS Authors. (2026). *NestJS Framework Documentation: Modular Architecture and Dependency Injection*.
5. Next.js Core Team. (2026). *Next.js 14 App Router and Client-Side Data Caching Guide*.
6. Martin, R. C. (2017). *Clean Architecture: A Craftsman's Guide to Software Structure and Design*. Prentice Hall.
