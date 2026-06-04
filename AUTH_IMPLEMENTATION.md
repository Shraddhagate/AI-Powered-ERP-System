# JWT Authentication Implementation Guide

This document describes the complete JWT authentication flow implemented in Amdox ERP.

## Architecture Overview

### Backend (NestJS)
- **Strategy**: JWT with Passport.js
- **Password Hashing**: bcrypt (12 rounds)
- **Token Expiration**: Configurable (default: 30 days)
- **Multi-Tenant**: Tenant ID embedded in JWT payload

### Frontend (Next.js)
- **State Management**: Zustand with localStorage persistence
- **Route Protection**: Middleware + ProtectedRoute component
- **Token Storage**: localStorage (recommended to upgrade to secure HTTP-only cookies)
- **Interceptors**: Automatic token injection, 401 redirect

## Backend Setup

### 1. JWT Configuration (Already Configured)
**File**: `apps/backend/src/auth/auth.module.ts`

```typescript
JwtModule.registerAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    secret: config.get<string>('JWT_SECRET'),
    signOptions: { expiresIn: config.get<string>('JWT_EXPIRES_IN') || '7d' },
  }),
})
```

### 2. Auth Service
**File**: `apps/backend/src/auth/auth.service.ts`

- `login(dto)`: Authenticates user via email + password + tenantSlug
- `register(dto)`: Creates new user in tenant
- `getProfile(userId, tenantId)`: Retrieves user profile
- `signToken()`: Generates JWT token with user claims

**Features**:
- ✅ bcrypt password hashing/verification
- ✅ Tenant isolation (email unique per tenant)
- ✅ Soft delete support (deletedAt field)
- ✅ Active status verification

### 3. JWT Strategy
**File**: `apps/backend/src/auth/strategies/jwt.strategy.ts`

Extracts JWT from Bearer token and validates:
- Token signature
- Token expiration
- User exists and is active
- User belongs to correct tenant

### 4. Auth Guards
**File**: `apps/backend/src/common/guards/jwt-auth.guard.ts`

- Enforces JWT on protected routes
- Supports `@Public()` decorator for public endpoints
- Custom error messages

**Usage**:
```typescript
@Public()  // Skip JWT check
@Post('login')
login(@Body() dto: LoginDto) { ... }

@Get('profile')  // Requires JWT
@ApiBearerAuth()
getProfile(@CurrentUser() user: AuthUser) { ... }
```

### 5. Roles Guard
**File**: `apps/backend/src/common/guards/roles.guard.ts`

Enforces role-based access control (RBAC):
- ADMIN > MANAGER > EMPLOYEE hierarchy

**Usage**:
```typescript
@Roles(Role.ADMIN, Role.MANAGER)
@Get('reports')
getReports() { ... }
```

### 6. Decorators
- `@CurrentUser()`: Injects authenticated user
- `@TenantId()`: Injects tenant ID from JWT
- `@Roles(...roles)`: Specifies required roles

## Frontend Setup

### 1. Auth Store (Zustand)
**File**: `apps/frontend/stores/auth.store.ts`

```typescript
export const useAuthStore = create<AuthState>()(
  persist((set) => ({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
    setAuth: (token, user) => { ... },
    logout: () => { ... },
  }))
);
```

**Features**:
- ✅ Persistent storage (localStorage)
- ✅ Loading state for hydration
- ✅ Logout functionality

### 2. Auth Hook
**File**: `apps/frontend/hooks/useAuth.ts`

Provides convenient access to auth state:
```typescript
const { user, token, isAuthenticated, isLoading, logout, hasRole, hasPermission } = useAuth();

if (hasRole(['ADMIN', 'MANAGER'])) {
  // Show admin features
}
```

### 3. Login Page
**File**: `apps/frontend/app/(auth)/login/page.tsx`

- Email validation
- Password input
- Tenant slug selection
- Error handling
- Loading state

### 4. Register Page
**File**: `apps/frontend/app/(auth)/register/page.tsx`

- First/Last name input
- Email validation
- Password validation (8+ chars)
- Tenant slug selection

### 5. Route Protection

#### Middleware
**File**: `apps/frontend/middleware.ts`

- Redirects unauthenticated users to `/login`
- Redirects authenticated users away from `/login`

#### ProtectedRoute Component
**File**: `apps/frontend/components/layout/protected-route.tsx`

```typescript
<ProtectedRoute requiredRoles={['ADMIN']}>
  <AdminPanel />
</ProtectedRoute>
```

**Features**:
- ✅ Loading indicator
- ✅ Role-based access
- ✅ Permission denial page

### 6. API Client
**File**: `apps/frontend/lib/api.ts`

- Axios instance with Bearer token injection
- Automatic 401 redirect to `/login`
- Response data extraction

## Testing the Auth Flow

### 1. Setup Database
```bash
# Install dependencies
npm install

# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:migrate

# Seed test data
npm run db:seed
```

### 2. Test Credentials
After seeding, use these credentials:

**Workspace**: `acme`

**Admin User**:
- Email: `admin@acme.com`
- Password: `Admin123!`

**Manager User**:
- Email: `manager@acme.com`  
- Password: `User@123456`

**Employee User**:
- Email: `employee@acme.com`
- Password: `User@123456`

### 3. Start Services
```bash
# Terminal 1: Backend
npm run dev:backend

# Terminal 2: Frontend
npm run dev:frontend

# Optional: Prisma Studio
npm run db:studio
```

### 4. Manual Testing
1. Visit `http://localhost:3000/login`
2. Enter workspace: `acme`
3. Enter email and password
4. Click "Sign in"
5. Should redirect to `/dashboard`
6. Token should be in localStorage
7. Click logout to clear session

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - Login with email + password + tenant
- `POST /api/v1/auth/register` - Register new user in tenant
- `GET /api/v1/auth/profile` - Get current user profile (requires JWT)

**Request Example**:
```json
POST /api/v1/auth/login
{
  "email": "admin@acme.com",
  "password": "Admin123!",
  "tenantSlug": "acme"
}
```

**Response**:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "expiresIn": "30d"
}
```

## Security Considerations

### ✅ Implemented
- Bcrypt password hashing (12 rounds)
- JWT token signing with secret
- Tenant isolation
- Role-based access control
- Soft delete for users
- Active status verification
- CORS configuration

### ⚠️ Recommendations for Production
1. **Use HTTP-only Cookies**: Move token from localStorage to HTTP-only cookies
2. **Refresh Tokens**: Implement short-lived access tokens + refresh tokens
3. **Rate Limiting**: Already configured (100 req/min)
4. **HTTPS**: Enable SSL/TLS in production
5. **Environment Variables**: Use secure vaults (AWS Secrets, HashiCorp Vault)
6. **Token Rotation**: Implement token rotation on refresh
7. **CSRF Protection**: Add CSRF tokens for state-changing requests

## Troubleshooting

### Login fails with "Invalid credentials"
- Check tenant slug exists and is active
- Verify email matches user in database
- Ensure password is correct

### "Unauthorized" on protected routes
- Verify token is in localStorage
- Check token hasn't expired
- Ensure JWT_SECRET matches between backend and .env

### CORS errors
- Check `FRONTEND_URL` in .env
- Ensure backend CORS is enabled in main.ts

### Seed script fails
- Verify DATABASE_URL is correct
- Ensure PostgreSQL is running
- Check migrations have been applied

## Next Steps

1. **Implement Refresh Token Flow**: For better UX and security
2. **Add Password Reset**: Email-based password recovery
3. **Add Two-Factor Authentication**: SMS or authenticator app
4. **Add OAuth Integration**: Google, GitHub login
5. **Add Activity Logging**: Track auth events for security audit

---

**Version**: 1.0  
**Last Updated**: 2026-05-19
