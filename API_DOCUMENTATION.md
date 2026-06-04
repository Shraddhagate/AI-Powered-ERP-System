# ERP Platform - REST API Reference

All requests must contain an `Authorization` header with a valid bearer token (`Bearer <jwt_token>`) except for authentication endpoints. The backend automatically extracts `tenantId` from JWT tokens to guarantee isolation.

---

## 1. Authentication Endpoints

### `POST /api/v1/auth/login`
Authenticates user and returns access token.

- **Request Body**:
  ```json
  {
    "email": "admin@acme.com",
    "password": "Admin123!",
    "tenantSlug": "acme"
  }
  ```
- **Response**:
  ```json
  {
    "accessToken": "eyJhbGciOi...",
    "tokenType": "Bearer",
    "expiresIn": "24h"
  }
  ```

### `GET /api/v1/auth/profile`
Fetches current logged-in profile. Password hash is strictly excluded.

- **Response**:
  ```json
  {
    "id": "usr-01",
    "email": "admin@acme.com",
    "firstName": "Sarah",
    "lastName": "Admin",
    "role": "ADMIN",
    "tenantId": "tenant-01",
    "createdAt": "2026-05-20T12:00:00Z"
  }
  ```

---

## 2. Finance Endpoints

### `GET /api/v1/finance/accounts`
Lists all active accounts in the tenant's General Ledger.

- **Response**:
  ```json
  [
    {
      "id": "acc-01",
      "code": "1000",
      "name": "Cash",
      "type": "ASSET",
      "balance": "150450.00"
    }
  ]
  ```

### `POST /api/v1/finance/journal`
Creates a double-entry general ledger journal entry. Sum of debits must equal credits.

- **Request Body**:
  ```json
  {
    "reference": "JE-2026-001",
    "description": "Office rent payment",
    "date": "2026-05-28T00:00:00.000Z",
    "lines": [
      {
        "debitAccountId": "acc-expense-01",
        "amount": 2500,
        "description": "Debit rent expense"
      },
      {
        "creditAccountId": "acc-cash-01",
        "amount": 2500,
        "description": "Credit cash asset"
      }
    ]
  }
  ```

---

## 3. HR & Leaves Endpoints

### `GET /api/v1/hr/employees`
Lists paginated employees in the tenant.

- **Query Parameters**:
  - `page`: default 1
  - `limit`: default 20
- **Response**:
  ```json
  {
    "data": [
      {
        "id": "emp-01",
        "employeeCode": "EMP-001",
        "firstName": "Alice",
        "lastName": "Johnson",
        "position": "Senior Engineer"
      }
    ],
    "total": 3
  }
  ```

### `POST /api/v1/hr/leave/requests`
Submits a leave request. Automatically checked against current balances.

- **Request Body**:
  ```json
  {
    "employeeId": "emp-01",
    "leaveTypeId": "lt-sick-01",
    "startDate": "2026-06-01T00:00:00.000Z",
    "endDate": "2026-06-03T00:00:00.000Z",
    "days": 3,
    "reason": "Medical checkup"
  }
  ```

---

## 4. Inventory Endpoints

### `GET /api/v1/inventory/products`
Lists all active catalog products.

- **Response**:
  ```json
  {
    "data": [
      {
        "id": "prod-01",
        "sku": "MOUSE-001",
        "name": "Wireless Mouse",
        "price": "49.99",
        "cost": "18.00",
        "reorderPoint": 20,
        "inventory": { "quantity": 150 }
      }
    ],
    "total": 4
  }
  ```

### `PATCH /api/v1/inventory/products/:id/stock`
Adjusts warehouse stock. Automatically appends a detailed `StockMovement` audit record.

- **Request Body**:
  ```json
  {
    "quantity": 50,
    "operation": "ADD",
    "reason": "Shipment PO-04 received",
    "reference": "PO-04"
  }
  ```
- **Response**:
  ```json
  {
    "id": "inv-01",
    "productId": "prod-01",
    "quantity": 200,
    "alert": false
  }
  ```

### `GET /api/v1/inventory/movements`
Lists paginated warehouse movements audit ledger.

- **Response**:
  ```json
  {
    "data": [
      {
        "id": "mov-01",
        "productId": "prod-01",
        "quantity": 50,
        "type": "IN",
        "reason": "Shipment PO-04 received",
        "reference": "PO-04",
        "createdAt": "2026-05-28T22:00:00.000Z",
        "product": { "sku": "MOUSE-001", "name": "Wireless Mouse" }
      }
    ],
    "total": 1,
    "pages": 1
  }
  ```

### `GET /api/v1/inventory/analytics`
Fetches analytics, monthly stock activity volumes, and key KPI summaries.

- **Response**:
  ```json
  {
    "metrics": {
      "totalValue": 8450.00,
      "totalSkus": 4,
      "lowStockCount": 1,
      "totalSuppliers": 1,
      "totalItems": 245
    },
    "movementTrends": [
      { "month": "May", "inVolume": 250, "outVolume": 180 }
    ],
    "recentMovements": []
  }
  ```
