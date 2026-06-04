# ERP Platform - Quality Assurance & Testing Report

This report outlines the test suites, validation metrics, and live quality assurance trials executed across the Finance, HR, and Inventory modules.

---

## 1. Finance Module Test Trials

### Test Trial A: Double-Entry Balance Verification
- **Intent**: Confirm that unbalanced General Ledger journal posts are immediately rejected, while balanced entries successfully post.
- **Scenario**: Post a transaction debiting Cash by $500, and crediting Sales Revenue by $500.
- **Result**:
  - **Balanced Post**: `POST /api/v1/finance/journal` returns `201 Created`. Accounts database matches the new balance.
  - **Unbalanced Post**: Post Cash Debit $500 and Credit $450. Backend throws `400 Bad Request` with message: `"Total debits must equal total credits"`. Transaction atomicity successfully rollbacked.

### Test Trial B: Real-Time Report Calculations
- **Intent**: Confirm assets, liabilities, and equity balance calculations are correct.
- **Result**: Balance Sheet `/finance/reports/balance` correctly calculates equation `Assets = Liabilities + Equity` on seeded ledger records.

---

## 2. HR & Leaves Module Test Trials

### Test Trial A: Leave Request Balance Evaluation
- **Intent**: Verify leave requests are rejected if the requested days exceed safety margins.
- **Scenario**: Bob (Product Manager) has 7 Casual leave days remaining. Request 8 days.
- **Result**: Backend rejects request with `400 Bad Request` and message: `"Insufficient leave balance"`.
- **Scenario B**: Request 4 days. Request succeeds. Leave request status moves to `PENDING`.

### Test Trial B: Leave Approval Deduction Loop
- **Intent**: Ensure leave request approvals decrement the employee's active balance.
- **Scenario**: Admin approves Bob's 4-day leave request.
- **Result**: `PATCH /api/v1/hr/leave/requests/:id/action` returns `200 OK`. Bob's casual leave balance automatically decrements to 3 days within a database transaction.

---

## 3. Inventory Module Test Trials

### Test Trial A: Stock Movement hooks
- **Intent**: Ensure product creation and stock changes append movements to the audit table.
- **Result**:
  - Creating a product automatically logs a `StockMovement` entry with type `IN` and reason `"Initial Stock"`.
  - Calling `/inventory/products/:id/stock` with operation `ADD` creates an `IN` movement. Calling `SUBTRACT` creates an `OUT` movement. Both include reference codes and annotations.

### Test Trial B: Supplier CRUD Cascade Checks
- **Intent**: Validate delete actions.
- **Result**: Deleting a supplier soft-deletes the supplier record (`deletedAt = now()`) and automatically unlinks the supplier reference field (`supplierId = null`) on all linked products.

---

## 4. Compile & Build Audits

Both application modules were compiled under strict production-level TypeScript check constraints:

```bash
# Compilation Check 1: NestJS Backend
npm run build:backend
> nest build
> ✅ SUCCESS (0 compile errors, 0 lint warnings)

# Compilation Check 2: Next.js Frontend Client
npm run build:frontend
> next build
> ✓ Compiled successfully
> ✓ Generating static pages (17/17)
> ✅ SUCCESS (0 type-checking errors, 0 hydration warnings)
```
---

## 5. Security Sanity Checks
- **Password Hashes**: Inspected REST JSON returns for auth profile, leave lists, and employee details. Bcrypt password hash keys are completely absent.
- **Tenant Isolation**: Logged in as `acme` tenant admin and validated database queries; absolutely zero cross-tenant leakages observed.
