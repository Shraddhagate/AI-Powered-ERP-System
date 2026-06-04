import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
  withCredentials: false,
});

// Ensure credentials are not sent by default from the browser to avoid CORS issues
api.defaults.withCredentials = false;

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('access_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => {
    // Handle NestJS response wrapper
    const data = res.data;
    if (data?.data !== undefined) {
      return data.data;
    }
    return data;
  },
  (error: AxiosError<{ message: string }>) => {
    console.error('API Error:', error.message, error.response?.data);
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data?.message || error.message);
  },
);

// ── Auth ──────────────────────────────────────────────────────────────────────

export const authApi = {
  login: (data: { email: string; password: string; tenantSlug: string }) =>
    api.post('/auth/login', data),
  register: (data: any) => api.post('/auth/register', data),
  getProfile: () => api.get('/auth/profile'),
};

// ── Finance ───────────────────────────────────────────────────────────────────

export const financeApi = {
  getAccounts: () => api.get('/finance/accounts'),
  createAccount: (data: any) => api.post('/finance/accounts', data),
  createJournal: (data: any) => api.post('/finance/journal', data),
  getJournals: (page = 1) => api.get(`/finance/journal?page=${page}`),
  createTransaction: (data: any) => api.post('/finance/transactions', data),
  getTransactions: (page = 1) => api.get(`/finance/transactions?page=${page}`),
  getBalanceSummary: () => api.get('/finance/reports/balance'),
  getAnalytics: (months = 12) => api.get(`/finance/analytics?months=${months}`),
  getBalanceSheet: () => api.get('/finance/balance-sheet'),
  getAnalyticsRevenue: (months = 12) => api.get(`/finance/analytics/revenue?months=${months}`),
  getAnalyticsExpenses: (months = 12) => api.get(`/finance/analytics/expenses?months=${months}`),
};

// ── HR ────────────────────────────────────────────────────────────────────────

export const hrApi = {
  getDepartments: () => api.get('/hr/departments'),
  createDepartment: (data: any) => api.post('/hr/departments', data),
  getEmployees: (page = 1, limit = 20) => api.get(`/hr/employees?page=${page}&limit=${limit}`),
  getEmployee: (id: string) => api.get(`/hr/employees/${id}`),
  createEmployee: (data: any) => api.post('/hr/employees', data),
  updateEmployee: (id: string, data: any) => api.patch(`/hr/employees/${id}`, data),
  deleteEmployee: (id: string) => api.delete(`/hr/employees/${id}`),
  checkIn: (data: any) => api.post('/hr/attendance/check-in', data),
  checkOut: (attendanceId: string, data: any) => api.patch(`/hr/attendance/${attendanceId}/check-out`, data),
  getAttendance: (employeeId?: string, page = 1) =>
    api.get(`/hr/attendance?employeeId=${employeeId || ''}&page=${page}`),
  getPayroll: (month: number, year: number) =>
    api.get(`/hr/payroll?month=${month}&year=${year}`),
};

export const leaveApi = {
  getTypes: () => api.get('/hr/leave/types'),
  getBalances: (employeeId?: string) => api.get(`/hr/leave/balances?employeeId=${employeeId || ''}`),
  listRequests: (employeeId?: string) => api.get(`/hr/leave/requests?employeeId=${employeeId || ''}`),
  getRequest: (id: string) => api.get(`/hr/leave/requests/${id}`),
  applyLeave: (data: any) => api.post('/hr/leave/requests', data),
  actOnRequest: (id: string, data: any) => api.patch(`/hr/leave/requests/${id}/action`, data),
};

// ── Inventory ─────────────────────────────────────────────────────────────────

export const inventoryApi = {
  getProducts: (page = 1) => api.get(`/inventory/products?page=${page}`),
  createProduct: (data: any) => api.post('/inventory/products', data),
  updateProduct: (id: string, data: any) => api.patch(`/inventory/products/${id}`, data),
  updateStock: (id: string, data: any) => api.patch(`/inventory/products/${id}/stock`, data),
  getLowStock: () => api.get('/inventory/products/low-stock'),
  getSuppliers: () => api.get('/inventory/suppliers'),
  createSupplier: (data: any) => api.post('/inventory/suppliers', data),
  updateSupplier: (id: string, data: any) => api.patch(`/inventory/suppliers/${id}`, data),
  deleteSupplier: (id: string) => api.delete(`/inventory/suppliers/${id}`),
  getStockMovements: (page = 1, productId?: string) =>
    api.get(`/inventory/movements?page=${page}${productId ? '&productId=' + productId : ''}`),
  getAnalytics: () => api.get('/inventory/analytics'),
};

// ── AI ────────────────────────────────────────────────────────────────────────

export const aiApi = {
  getForecast: (periods = 6) => api.get(`/ai/forecast?periods=${periods}`),
  getInventoryForecast: () => api.get('/ai/inventory-forecast'),
  getInsights: () => api.get('/ai/insights'),
};

// ── Users ─────────────────────────────────────────────────────────────────────

export const usersApi = {
  getUsers: () => api.get('/users'),
  updateUser: (id: string, data: { role?: string; isActive?: boolean }) =>
    api.patch(`/users/${id}`, data),
};

// ── Dashboard ─────────────────────────────────────────────────────────────────

export const dashboardApi = {
  getSummary: () => api.get('/dashboard/summary'),
  getRevenueChart: (months = 12) => api.get(`/dashboard/revenue-chart?months=${months}`),
};
