'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { inventoryApi, aiApi } from '@/lib/api';
import {
  createProductSchema,
  CreateProductInput,
  updateProductSchema,
  UpdateProductInput,
  createSupplierSchema,
  CreateSupplierInput,
} from '@/lib/validations';
import { Header } from '@/components/layout/header';
import { EditModal } from '@/components/ui/edit-modal';
import { SearchFilterBar } from '@/components/ui/search-filter-bar';
import { formatCurrency } from '@/lib/utils';
import {
  Plus,
  AlertTriangle,
  Package,
  Pencil,
  Download,
  Users,
  History,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Trash2,
  Activity,
  ArrowUpRight,
  ArrowDownLeft,
  Truck,
  CheckCircle,
  Clock,
  ExternalLink,
  DollarSign,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend,
} from 'recharts';

type Product = {
  id: string;
  sku: string;
  name: string;
  description?: string;
  price: number;
  cost: number;
  reorderPoint: number;
  category?: string;
  supplierId?: string;
  inventory?: { quantity: number };
  supplier?: { id: string; name: string };
};

type Supplier = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  _count?: { products: number };
};

const inputCls = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-150';

const Field = ({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) => (
  <div>
    <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
    {children}
    {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
  </div>
);const TableSkeleton = () => (
  <div className="animate-pulse space-y-4 p-4 bg-white rounded-xl">
    <div className="h-8 bg-slate-100 rounded w-full"></div>
    {[...Array(5)].map((_, i) => (
      <div key={i} className="grid grid-cols-6 gap-4 py-3 border-b border-slate-100">
        <div className="h-4 bg-slate-100 rounded col-span-1"></div>
        <div className="h-4 bg-slate-100 rounded col-span-2"></div>
        <div className="h-4 bg-slate-100 rounded col-span-1"></div>
        <div className="h-4 bg-slate-100 rounded col-span-1"></div>
        <div className="h-4 bg-slate-100 rounded col-span-1"></div>
      </div>
    ))}
  </div>
);

const KpiSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-pulse">
    {[...Array(4)].map((_, i) => (
      <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 h-28 space-y-3">
        <div className="h-4 bg-slate-100 rounded w-2/3"></div>
        <div className="h-8 bg-slate-100 rounded w-1/2"></div>
      </div>
    ))}
  </div>
);


const TABS = [
  { key: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { key: 'products', label: 'Products', icon: Package },
  { key: 'suppliers', label: 'Suppliers', icon: Truck },
  { key: 'movements', label: 'Stock Movements', icon: History },
  { key: 'alerts', label: 'Reorder Alerts', icon: AlertTriangle },
] as const;

export default function InventoryPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'dashboard' | 'products' | 'suppliers' | 'movements' | 'alerts'>('dashboard');
  
  // Modals & UI States
  const [showCreateProduct, setShowCreateProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const [showCreateSupplier, setShowCreateSupplier] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  
  const [adjustingProduct, setAdjustingProduct] = useState<Product | null>(null);
  const [adjustQty, setAdjustQty] = useState(10);
  const [adjustOp, setAdjustOp] = useState<'ADD' | 'SUBTRACT' | 'SET'>('ADD');
  const [adjustReason, setAdjustReason] = useState('Manual restock');
  const [adjustRef, setAdjustRef] = useState('');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  
  const [movementSearch, setMovementSearch] = useState('');
  const [movementPage, setMovementPage] = useState(1);

  // ── Queries ─────────────────────────────────────────────────────────────────
  const { data: products, isLoading: loadingProducts } = useQuery({ queryKey: ['products'], queryFn: () => inventoryApi.getProducts() });
  const { data: lowStock } = useQuery({ queryKey: ['low-stock'], queryFn: inventoryApi.getLowStock });
  const { data: suppliers, isLoading: loadingSuppliers } = useQuery({ queryKey: ['suppliers'], queryFn: inventoryApi.getSuppliers });
  const { data: analytics, isLoading: loadingAnalytics } = useQuery({ queryKey: ['inventory-analytics'], queryFn: inventoryApi.getAnalytics });
  const { data: aiForecast } = useQuery({ queryKey: ['inventory-forecast'], queryFn: aiApi.getInventoryForecast });
  const { data: movements } = useQuery({ queryKey: ['movements', movementPage], queryFn: () => inventoryApi.getStockMovements(movementPage) });

  // ── Product Mutations ───────────────────────────────────────────────────────
  const createProductForm = useForm<CreateProductInput>({ resolver: zodResolver(createProductSchema) });
  const editProductForm = useForm<UpdateProductInput>({ resolver: zodResolver(updateProductSchema) });

  const createProduct = useMutation({
    mutationFn: inventoryApi.createProduct,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['low-stock'] });
      qc.invalidateQueries({ queryKey: ['inventory-analytics'] });
      toast.success('Product created successfully');
      setShowCreateProduct(false);
      createProductForm.reset();
    },
    onError: (err: any) => toast.error(String(err)),
  });

  const updateProduct = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProductInput }) =>
      inventoryApi.updateProduct(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['inventory-analytics'] });
      toast.success('Product updated successfully');
      setEditingProduct(null);
    },
    onError: (err: any) => toast.error(String(err)),
  });

  // ── Supplier Mutations ──────────────────────────────────────────────────────
  const createSupplierForm = useForm<CreateSupplierInput>({ resolver: zodResolver(createSupplierSchema) });
  const editSupplierForm = useForm<CreateSupplierInput>({ resolver: zodResolver(createSupplierSchema) });

  const createSupplier = useMutation({
    mutationFn: inventoryApi.createSupplier,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['suppliers'] });
      qc.invalidateQueries({ queryKey: ['inventory-analytics'] });
      toast.success('Supplier added successfully');
      setShowCreateSupplier(false);
      createSupplierForm.reset();
    },
    onError: (err: any) => toast.error(String(err)),
  });

  const updateSupplier = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateSupplierInput }) =>
      inventoryApi.updateSupplier(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['suppliers'] });
      toast.success('Supplier details updated');
      setEditingSupplier(null);
    },
    onError: (err: any) => toast.error(String(err)),
  });

  const deleteSupplier = useMutation({
    mutationFn: inventoryApi.deleteSupplier,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['suppliers'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['inventory-analytics'] });
      toast.success('Supplier removed successfully');
    },
    onError: (err: any) => toast.error(String(err)),
  });

  // ── Stock Adjust Mutation ───────────────────────────────────────────────────
  const updateStock = useMutation({
    mutationFn: ({ id, qty, op, reason, ref }: { id: string; qty: number; op: string; reason: string; ref?: string }) =>
      inventoryApi.updateStock(id, { quantity: qty, operation: op, reason, reference: ref || undefined }),
    onSuccess: (data: any) => {
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['low-stock'] });
      qc.invalidateQueries({ queryKey: ['inventory-analytics'] });
      qc.invalidateQueries({ queryKey: ['movements'] });
      qc.invalidateQueries({ queryKey: ['inventory-forecast'] });
      if (data?.alert) {
        toast.warning(data.message, { duration: 6000 });
      } else {
        toast.success('Stock adjusted successfully');
      }
      setAdjustingProduct(null);
    },
    onError: (err: any) => toast.error(String(err)),
  });

  // Data Unpacking
  const productList: Product[] = (products as any)?.data ?? [];
  const lowStockList: any[] = Array.isArray(lowStock) ? lowStock : [];
  const supplierList: Supplier[] = Array.isArray(suppliers) ? suppliers : (suppliers as any)?.data ?? [];
  const movementsData = movements as any;
  const movementList: any[] = movementsData?.data ?? [];
  const analyticsData = analytics as any;

  // Filter Categories
  const categories = useMemo(() => {
    const cats = new Set(productList.map((p) => p.category).filter(Boolean) as string[]);
    return Array.from(cats).sort();
  }, [productList]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    const q = search.toLowerCase();
    return productList.filter((p) => {
      const qty = p.inventory?.quantity ?? 0;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.category ?? '').toLowerCase().includes(q);
      const matchesCategory = !categoryFilter || p.category === categoryFilter;
      const matchesStock =
        !stockFilter ||
        (stockFilter === 'low' && qty <= p.reorderPoint) ||
        (stockFilter === 'ok' && qty > p.reorderPoint);
      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [productList, search, categoryFilter, stockFilter]);

  // Open Edit Modals
  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    editProductForm.reset({
      name: p.name,
      description: p.description ?? '',
      price: Number(p.price),
      cost: Number(p.cost),
      reorderPoint: p.reorderPoint,
      category: p.category ?? '',
      supplierId: p.supplierId ?? '',
    });
  };

  const openEditSupplier = (s: Supplier) => {
    setEditingSupplier(s);
    editSupplierForm.reset({
      name: s.name,
      email: s.email ?? '',
      phone: s.phone ?? '',
      address: s.address ?? '',
    });
  };

  const openAdjustStock = (p: Product) => {
    setAdjustingProduct(p);
    setAdjustQty(10);
    setAdjustOp('ADD');
    setAdjustReason('Procurement shipment received');
    setAdjustRef(`REC-${p.sku}-${Date.now().toString().slice(-4)}`);
  };

  // Reusable Select Suppliers Dropdown
  const SupplierSelect = ({ formRegister }: { formRegister: any }) => (
    <select {...formRegister} className={`${inputCls} bg-white`}>
      <option value="">No supplier linked</option>
      {supplierList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
    </select>
  );

  return (
    <div className="min-h-screen bg-gray-50/50 pb-12">
      <Header title="Inventory Module" subtitle="Manage enterprise products, stock tracking, and supplier intelligence." />
      
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        
        {/* Navigation sub-tabs */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
          <div className="flex gap-1 bg-gray-100 p-1.5 rounded-xl shadow-inner overflow-x-auto max-w-full">
            {TABS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150 flex items-center gap-2 whitespace-nowrap ${
                  tab === key
                    ? 'bg-white text-gray-900 shadow-sm ring-1 ring-black/5'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {key === 'alerts' && lowStockList.length > 0 && (
                  <span className="w-5 h-5 bg-red-500 text-white rounded-full text-[10px] flex items-center justify-center font-black animate-pulse">
                    {lowStockList.length}
                  </span>
                )}
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            {tab === 'products' && (
              <button
                onClick={() => setShowCreateProduct(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-sm transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            )}
            {tab === 'suppliers' && (
              <button
                onClick={() => setShowCreateSupplier(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-sm transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" /> Add Supplier
              </button>
            )}
          </div>
        </div>

        {/* ── 1. DASHBOARD TAB ────────────────────────────────────────────────── */}
        {tab === 'dashboard' && (
          loadingAnalytics ? (
            <div className="space-y-6 animate-in fade-in duration-200">
              <KpiSkeleton />
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl border border-gray-200 p-6 h-[380px] shadow-sm lg:col-span-2 animate-pulse" />
                <div className="bg-slate-900 rounded-2xl p-6 h-[380px] shadow-xl animate-pulse" />
              </div>
              <div className="bg-white rounded-2xl border border-gray-200 p-6 h-64 shadow-sm animate-pulse" />
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in duration-200">
            
            {/* KPI Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                {
                  label: 'Inventory Asset Value',
                  value: formatCurrency(analyticsData?.metrics?.totalValue ?? 0),
                  sub: `${analyticsData?.metrics?.totalItems ?? 0} total units stocked`,
                  icon: DollarSign,
                  color: 'bg-emerald-50 text-emerald-700 border-emerald-100',
                },
                {
                  label: 'Active SKUs',
                  value: analyticsData?.metrics?.totalSkus ?? 0,
                  sub: 'Cataloged products',
                  icon: Package,
                  color: 'bg-blue-50 text-blue-700 border-blue-100',
                },
                {
                  label: 'Low Stock Alerts',
                  value: analyticsData?.metrics?.lowStockCount ?? 0,
                  sub: 'Below reorder points',
                  icon: AlertTriangle,
                  color: analyticsData?.metrics?.lowStockCount > 0
                    ? 'bg-rose-50 text-rose-700 border-rose-100 animate-pulse'
                    : 'bg-gray-50 text-gray-500 border-gray-100',
                },
                {
                  label: 'Registered Suppliers',
                  value: analyticsData?.metrics?.totalSuppliers ?? 0,
                  sub: 'Active supply vendors',
                  icon: Truck,
                  color: 'bg-purple-50 text-purple-700 border-purple-100',
                },
              ].map(({ label, value, sub, icon: Icon, color }) => (
                <div key={label} className={`rounded-xl border p-5 bg-white shadow-sm flex items-start justify-between transition-all hover:shadow-md ${color}`}>
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">{label}</p>
                    <p className="text-3xl font-extrabold tracking-tight">{value}</p>
                    <p className="text-xs font-semibold text-gray-500">{sub}</p>
                  </div>
                  <div className="p-3 bg-white rounded-lg shadow-sm border border-black/5">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
              ))}
            </div>

            {/* Main analytics segment */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Trends Graph */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">Stock Movement Velocity</h3>
                    <p className="text-xs text-gray-500 font-semibold">Procurement (IN) vs Sales shipments (OUT) over last 6 months</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-bold text-gray-500">
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-blue-500 rounded-full"/> IN</span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-rose-500 rounded-full"/> OUT</span>
                  </div>
                </div>

                <div className="h-[300px] w-full">
                  {analyticsData?.movementTrends ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analyticsData.movementTrends}>
                        <defs>
                          <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorOut" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                        <RechartsTooltip
                          contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                        />
                        <Area type="monotone" dataKey="inVolume" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorIn)" name="IN Volume" />
                        <Area type="monotone" dataKey="outVolume" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorOut)" name="OUT Volume" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-gray-400">Loading trend visuals...</div>
                  )}
                </div>
              </div>

              {/* AI Forecast & Intelligent Alerts */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-xl flex flex-col justify-between border border-slate-700/50">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <Activity className="w-5 h-5 text-emerald-400 animate-pulse" />
                      <h3 className="font-bold tracking-tight text-lg">AI Operations Risk</h3>
                    </div>
                    <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full text-[10px] font-black uppercase">Active</span>
                  </div>

                  <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                    {Array.isArray(aiForecast) && aiForecast.length > 0 ? (
                      aiForecast.map((item: any) => (
                        <div key={item.productId} className="bg-white/5 border border-white/5 rounded-xl p-3 flex items-start gap-2.5">
                          {item.status === 'REORDER_NEEDED' ? (
                            <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                          ) : (
                            <Clock className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                          )}
                          <div className="space-y-1">
                            <p className="text-xs font-bold truncate max-w-[170px]">{item.productName}</p>
                            <p className="text-[10px] opacity-75 font-semibold">
                              Days to stockout: <span className={item.status === 'REORDER_NEEDED' ? 'text-rose-400 font-extrabold' : 'text-amber-400 font-extrabold'}>{item.estimatedDaysUntilStockout} days</span>
                            </p>
                            <p className="text-[10px] text-emerald-400 font-bold">Rec. Restock: {item.recommendedOrderQty} units</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">Predictive AI analyzing stock levels...</p>
                    )}
                  </div>
                </div>

                <div className="border-t border-white/10 pt-4 mt-4 flex items-center justify-between text-xs text-slate-400 font-semibold">
                  <span>Based on Moving Average demand</span>
                  <span className="flex items-center gap-1 text-emerald-400">92% conf <CheckCircle className="w-3.5 h-3.5" /></span>
                </div>
              </div>

            </div>

            {/* Recent stock movements */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-gray-900 text-lg">Recent Stock Activities</h3>
              <div className="overflow-x-auto rounded-xl border border-gray-100">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase">
                    <tr>
                      <th className="px-4 py-3">Timestamp</th>
                      <th className="px-4 py-3">SKU</th>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3 text-center">Movement Type</th>
                      <th className="px-4 py-3 text-right">Quantity</th>
                      <th className="px-4 py-3">Reference Code</th>
                      <th className="px-4 py-3">Reason / Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {analyticsData?.recentMovements?.map((m: any) => (
                      <tr key={m.id} className="hover:bg-gray-50/50">
                        <td className="px-4 py-3 text-xs text-gray-400 font-semibold">{new Date(m.createdAt).toLocaleString()}</td>
                        <td className="px-4 py-3 font-mono text-xs font-bold text-slate-600">{m.product?.sku}</td>
                        <td className="px-4 py-3 font-bold text-gray-900">{m.product?.name}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            m.type === 'IN'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                              : m.type === 'OUT'
                              ? 'bg-rose-50 text-rose-700 border border-rose-100'
                              : 'bg-amber-50 text-amber-700 border border-amber-100'
                          }`}>
                            {m.type === 'IN' ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownLeft className="w-3.5 h-3.5" />}
                            {m.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-black text-slate-700">{m.quantity}</td>
                        <td className="px-4 py-3 text-xs text-gray-400 font-semibold">{m.reference ?? '—'}</td>
                        <td className="px-4 py-3 text-gray-600 font-semibold">{m.reason ?? '—'}</td>
                      </tr>
                    ))}
                    {(!analyticsData?.recentMovements || analyticsData.recentMovements.length === 0) && (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-gray-400 italic">No logged stock activities yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            </div>
          )
        )}

        {/* ── 2. PRODUCTS TAB ────────────────────────────────────────────────── */}
        {tab === 'products' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <SearchFilterBar
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search products by title, SKU, or category..."
              filters={[
                {
                  key: 'category',
                  placeholder: 'Filter by Category',
                  options: categories.map((c) => ({ value: c, label: c })),
                },
                {
                  key: 'stock',
                  placeholder: 'Filter by Stock Level',
                  options: [
                    { value: 'low', label: 'Low Stock Alerts' },
                    { value: 'ok', label: 'In Stock (OK)' },
                  ],
                },
              ]}
              filterValues={{ category: categoryFilter, stock: stockFilter }}
              onFilterChange={(key, val) => {
                if (key === 'category') setCategoryFilter(val);
                else setStockFilter(val);
              }}
              resultCount={filteredProducts.length}
              totalCount={productList.length}
            />

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              {loadingProducts ? (
                <TableSkeleton />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase">
                      <tr>
                        <th className="px-4 py-3">SKU</th>
                        <th className="px-4 py-3">Product Details</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3 text-right">Unit Price</th>
                        <th className="px-4 py-3 text-right">Unit Cost</th>
                        <th className="px-4 py-3 text-center">Stock Level</th>
                        <th className="px-4 py-3 text-center">Reorder Threshold</th>
                        <th className="px-4 py-3 text-center">Status</th>
                        <th className="px-4 py-3 text-center">Procurement Actions</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {filteredProducts.map((p) => {
                        const qty = p.inventory?.quantity ?? 0;
                        const isLow = qty <= p.reorderPoint;
                        return (
                          <tr key={p.id} className={`hover:bg-gray-50/50 transition-colors ${isLow ? 'bg-rose-50/10' : ''}`}>
                            <td className="px-4 py-4 font-mono text-xs font-bold text-slate-500">{p.sku}</td>
                            <td className="px-4 py-4">
                              <p className="font-bold text-gray-900">{p.name}</p>
                              {p.description && <p className="text-[10px] text-gray-400 line-clamp-1 max-w-[200px]">{p.description}</p>}
                            </td>
                            <td className="px-4 py-4"><span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md text-[11px] font-bold">{p.category ?? 'Uncategorized'}</span></td>
                            <td className="px-4 py-4 text-right font-bold text-gray-900">{formatCurrency(Number(p.price))}</td>
                            <td className="px-4 py-4 text-right text-gray-400 font-semibold">{formatCurrency(Number(p.cost))}</td>
                            <td className={`px-4 py-4 text-center text-lg font-black ${isLow ? 'text-rose-600' : 'text-emerald-600'}`}>{qty}</td>
                            <td className="px-4 py-4 text-center text-gray-400 font-bold">{p.reorderPoint}</td>
                            <td className="px-4 py-4 text-center">
                              {isLow ? (
                                <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-600 text-xs font-bold px-2 py-0.5 rounded-full border border-rose-100"><AlertTriangle className="w-3 h-3" /> Low</span>
                              ) : (
                                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-600 text-xs font-bold px-2 py-0.5 rounded-full border border-emerald-100">OK</span>
                              )}
                            </td>
                            <td className="px-4 py-4 text-center">
                              <button
                                onClick={() => openAdjustStock(p)}
                                className="text-xs px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition-colors shadow-sm"
                              >
                                Adjust Stock
                              </button>
                            </td>
                            <td className="px-4 py-4 text-right">
                              <button
                                onClick={() => openEditProduct(p)}
                                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors inline-block"
                                title="Edit product information"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredProducts.length === 0 && (
                        <tr>
                          <td colSpan={10} className="px-4 py-16 text-center">
                            <Package className="w-12 h-12 mx-auto text-gray-200 mb-2 animate-bounce" />
                            {productList.length === 0 ? (
                              <>
                                <p className="text-gray-400 font-semibold">Your inventory is currently empty</p>
                                <button onClick={() => setShowCreateProduct(true)} className="mt-2 text-blue-600 font-bold text-sm hover:underline">
                                  Add your first product
                                </button>
                              </>
                            ) : (
                              <p className="text-gray-400 font-semibold">No products match your filters</p>
                            )}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── 3. SUPPLIERS TAB ───────────────────────────────────────────────── */}
        {tab === 'suppliers' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              {loadingSuppliers ? (
                <TableSkeleton />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase">
                      <tr>
                        <th className="px-6 py-4">Vendor Name</th>
                        <th className="px-6 py-4">Email Contact</th>
                        <th className="px-6 py-4">Phone Number</th>
                        <th className="px-6 py-4">Business Address</th>
                        <th className="px-6 py-4 text-center">Products Supplied</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {supplierList.map((s) => (
                        <tr key={s.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4 font-bold text-gray-900 flex items-center gap-2">
                            <Truck className="w-4 h-4 text-gray-400" />
                            {s.name}
                          </td>
                          <td className="px-6 py-4 text-gray-600 font-medium">{s.email ?? '—'}</td>
                          <td className="px-6 py-4 text-gray-600 font-mono text-xs">{s.phone ?? '—'}</td>
                          <td className="px-6 py-4 text-gray-500 max-w-xs truncate">{s.address ?? '—'}</td>
                          <td className="px-6 py-4 text-center font-bold text-slate-800">{s._count?.products ?? 0}</td>
                          <td className="px-6 py-4 text-right space-x-1.5">
                            <button
                              onClick={() => openEditSupplier(s)}
                              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors inline-block"
                              title="Edit Supplier"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Remove supplier "${s.name}"? Products from this supplier will be unlinked.`)) {
                                  deleteSupplier.mutate(s.id);
                                }
                              }}
                              className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors inline-block"
                              title="Delete Supplier"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {supplierList.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-6 py-16 text-center">
                            <Truck className="w-12 h-12 mx-auto text-gray-200 mb-2 animate-bounce" />
                            <p className="text-gray-400 font-semibold">No registered vendors yet</p>
                            <button onClick={() => setShowCreateSupplier(true)} className="mt-2 text-blue-600 font-bold text-sm hover:underline">
                              Add your first supplier
                            </button>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── 4. STOCK MOVEMENTS TAB ─────────────────────────────────────────── */}
        {tab === 'movements' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">Stock Movements History</h3>
                  <p className="text-xs text-gray-500 font-semibold">Full audit trail of all warehouse allocations, adjustments, and order fulfillments</p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-100">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase">
                    <tr>
                      <th className="px-4 py-3">Timestamp</th>
                      <th className="px-4 py-3">SKU</th>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3 text-center">Movement Type</th>
                      <th className="px-4 py-3 text-right">Quantity</th>
                      <th className="px-4 py-3">Reference Code</th>
                      <th className="px-4 py-3">Reason / Annotation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {movementList.map((m: any) => (
                      <tr key={m.id} className="hover:bg-gray-50/50">
                        <td className="px-4 py-3 text-xs text-gray-400 font-semibold">{new Date(m.createdAt).toLocaleString()}</td>
                        <td className="px-4 py-3 font-mono text-xs font-bold text-slate-500">{m.product?.sku}</td>
                        <td className="px-4 py-3 font-bold text-gray-900">{m.product?.name}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            m.type === 'IN'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                              : m.type === 'OUT'
                              ? 'bg-rose-50 text-rose-700 border border-rose-100'
                              : 'bg-amber-50 text-amber-700 border border-amber-100'
                          }`}>
                            {m.type === 'IN' ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownLeft className="w-3.5 h-3.5" />}
                            {m.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-black text-slate-700">{m.quantity}</td>
                        <td className="px-4 py-3 text-xs text-gray-400 font-semibold">{m.reference ?? '—'}</td>
                        <td className="px-4 py-3 text-gray-600 font-semibold">{m.reason ?? '—'}</td>
                      </tr>
                    ))}
                    {movementList.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-4 py-16 text-center text-gray-400 italic">No historical stock movements logged yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination controls */}
              <div className="flex items-center justify-between border-t border-gray-100 pt-4 text-xs font-bold text-gray-500 uppercase">
                <button
                  disabled={movementPage <= 1}
                  onClick={() => setMovementPage(movementPage - 1)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-all"
                >
                  Previous
                </button>
                <span>Page {movementPage} of {movementsData?.pages ?? 1}</span>
                <button
                  disabled={movementPage >= (movementsData?.pages ?? 1)}
                  onClick={() => setMovementPage(movementPage + 1)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-all"
                >
                  Next
                </button>
              </div>

            </div>
          </div>
        )}

        {/* ── 5. REORDER ALERTS TAB ──────────────────────────────────────────── */}
        {tab === 'alerts' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {lowStockList.length === 0 ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-12 text-center max-w-2xl mx-auto space-y-3">
                <CheckCircle className="w-12 h-12 mx-auto text-emerald-500" />
                <h4 className="font-extrabold text-emerald-800 text-lg">Inventory Fully Stocked</h4>
                <p className="text-sm text-emerald-600 font-medium">All products are currently stocked adequately above their configured reorder points.</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="bg-rose-50 border border-rose-100 text-rose-800 p-4 rounded-xl flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 animate-pulse" />
                  <p className="text-sm font-semibold">We have detected <span className="font-black text-rose-900">{lowStockList.length} products</span> operating below safety parameters. Urgent restock is advised.</p>
                </div>
                
                {lowStockList.map((item: any) => (
                  <div key={item.productId} className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between shadow-sm transition-all hover:shadow-md">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-500" />
                        <span className="font-bold text-gray-900">{item.name}</span>
                        <span className="text-[10px] text-gray-400 font-mono bg-slate-100 border border-black/5 px-2 py-0.5 rounded-full font-bold">{item.sku}</span>
                      </div>
                      <p className="text-xs text-gray-500 font-semibold">
                        Stock remaining: <span className="font-black text-rose-600 text-sm">{item.currentQty}</span> · 
                        Reorder safety threshold: <span className="font-bold text-gray-700">{item.reorderPoint}</span> · 
                        Deficit to safety line: <span className="font-black text-amber-600">{item.deficit} units</span>
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const qty = item.deficit + item.reorderPoint;
                        updateStock.mutate({
                          id: item.productId,
                          qty,
                          op: 'ADD',
                          reason: 'Safety stock replenishment',
                          ref: `RESTOCK-${item.sku}-${Date.now().toString().slice(-4)}`
                        });
                      }}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
                    >
                      Restock Safety Margin
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* ── CREATE PRODUCT MODAL ─────────────────────────────────────────── */}
      <EditModal
        title="Add New Catalog Product"
        open={showCreateProduct}
        onClose={() => { setShowCreateProduct(false); createProductForm.reset(); }}
      >
        <form onSubmit={createProductForm.handleSubmit((d) => createProduct.mutate(d))} className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Field label="SKU (Unique Code)" error={createProductForm.formState.errors.sku?.message}>
              <input {...createProductForm.register('sku')} placeholder="e.g. LAP-001" className={inputCls} />
            </Field>
          </div>
          <div className="col-span-2">
            <Field label="Product Name" error={createProductForm.formState.errors.name?.message}>
              <input {...createProductForm.register('name')} placeholder="e.g. Latitude Laptop" className={inputCls} />
            </Field>
          </div>
          <Field label="Selling Price ($)" error={createProductForm.formState.errors.price?.message}>
            <input {...createProductForm.register('price')} type="number" step="0.01" placeholder="0.00" className={inputCls} />
          </Field>
          <Field label="Cost Price ($)" error={createProductForm.formState.errors.cost?.message}>
            <input {...createProductForm.register('cost')} type="number" step="0.01" placeholder="0.00" className={inputCls} />
          </Field>
          <Field label="Initial Stock" error={createProductForm.formState.errors.initialQty?.message}>
            <input {...createProductForm.register('initialQty')} type="number" placeholder="10" className={inputCls} />
          </Field>
          <Field label="Reorder Point" error={createProductForm.formState.errors.reorderPoint?.message}>
            <input {...createProductForm.register('reorderPoint')} type="number" placeholder="5" className={inputCls} />
          </Field>
          <div className="col-span-2">
            <Field label="Category" error={createProductForm.formState.errors.category?.message}>
              <input {...createProductForm.register('category')} placeholder="e.g. Office Electronics" className={inputCls} />
            </Field>
          </div>
          <div className="col-span-2">
            <Field label="Supplier Link">
              <SupplierSelect formRegister={createProductForm.register('supplierId')} />
            </Field>
          </div>
          <div className="col-span-2">
            <Field label="Description" error={createProductForm.formState.errors.description?.message}>
              <textarea {...createProductForm.register('description')} rows={2} className={`${inputCls} resize-none`} placeholder="Optional notes..."/>
            </Field>
          </div>
          <div className="col-span-2 flex justify-end gap-2 border-t pt-4 mt-2">
            <button type="button" onClick={() => setShowCreateProduct(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50 text-sm font-semibold">Cancel</button>
            <button type="submit" disabled={createProduct.isPending} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold disabled:opacity-50">
              {createProduct.isPending ? 'Saving...' : 'Add Catalog Item'}
            </button>
          </div>
        </form>
      </EditModal>

      {/* ── EDIT PRODUCT MODAL ───────────────────────────────────────────── */}
      <EditModal
        title={`Edit Product — ${editingProduct?.name}`}
        open={!!editingProduct}
        onClose={() => setEditingProduct(null)}
      >
        <form onSubmit={editProductForm.handleSubmit((d) => updateProduct.mutate({ id: editingProduct!.id, data: d }))} className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Field label="Product Name" error={editProductForm.formState.errors.name?.message}>
              <input {...editProductForm.register('name')} className={inputCls} />
            </Field>
          </div>
          <Field label="Selling Price ($)" error={editProductForm.formState.errors.price?.message}>
            <input {...editProductForm.register('price')} type="number" step="0.01" className={inputCls} />
          </Field>
          <Field label="Cost Price ($)" error={editProductForm.formState.errors.cost?.message}>
            <input {...editProductForm.register('cost')} type="number" step="0.01" className={inputCls} />
          </Field>
          <Field label="Reorder Point" error={editProductForm.formState.errors.reorderPoint?.message}>
            <input {...editProductForm.register('reorderPoint')} type="number" className={inputCls} />
          </Field>
          <Field label="Category" error={editProductForm.formState.errors.category?.message}>
            <input {...editProductForm.register('category')} className={inputCls} />
          </Field>
          <div className="col-span-2">
            <Field label="Supplier Link">
              <SupplierSelect formRegister={editProductForm.register('supplierId')} />
            </Field>
          </div>
          <div className="col-span-2">
            <Field label="Description" error={editProductForm.formState.errors.description?.message}>
              <textarea {...editProductForm.register('description')} rows={2} className={`${inputCls} resize-none`}/>
            </Field>
          </div>
          <div className="col-span-2 flex justify-end gap-2 border-t pt-4 mt-2">
            <button type="button" onClick={() => setEditingProduct(null)} className="px-4 py-2 border rounded-lg hover:bg-gray-50 text-sm font-semibold">Cancel</button>
            <button type="submit" disabled={updateProduct.isPending} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold disabled:opacity-50">
              {updateProduct.isPending ? 'Saving...' : 'Save Product Details'}
            </button>
          </div>
        </form>
      </EditModal>

      {/* ── CREATE SUPPLIER MODAL ────────────────────────────────────────── */}
      <EditModal
        title="Add Business Supplier Vendor"
        open={showCreateSupplier}
        onClose={() => { setShowCreateSupplier(false); createSupplierForm.reset(); }}
      >
        <form onSubmit={createSupplierForm.handleSubmit((d) => createSupplier.mutate(d))} className="space-y-4">
          <Field label="Supplier Business Name" error={createSupplierForm.formState.errors.name?.message}>
            <input {...createSupplierForm.register('name')} placeholder="e.g. Acme Microdevices" className={inputCls} />
          </Field>
          <Field label="Email Contact" error={createSupplierForm.formState.errors.email?.message}>
            <input {...createSupplierForm.register('email')} placeholder="e.g. support@acmemicro.com" className={inputCls} />
          </Field>
          <Field label="Phone Contact" error={createSupplierForm.formState.errors.phone?.message}>
            <input {...createSupplierForm.register('phone')} placeholder="e.g. +1-555-0105" className={inputCls} />
          </Field>
          <Field label="Address" error={createSupplierForm.formState.errors.address?.message}>
            <textarea {...createSupplierForm.register('address')} rows={2} placeholder="Physical corporate coordinates..." className={`${inputCls} resize-none`} />
          </Field>
          <div className="flex justify-end gap-2 border-t pt-4">
            <button type="button" onClick={() => setShowCreateSupplier(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50 text-sm font-semibold">Cancel</button>
            <button type="submit" disabled={createSupplier.isPending} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold disabled:opacity-50">
              {createSupplier.isPending ? 'Saving...' : 'Add Vendor'}
            </button>
          </div>
        </form>
      </EditModal>

      {/* ── EDIT SUPPLIER MODAL ──────────────────────────────────────────── */}
      <EditModal
        title={`Edit Supplier — ${editingSupplier?.name}`}
        open={!!editingSupplier}
        onClose={() => setEditingSupplier(null)}
      >
        <form onSubmit={editSupplierForm.handleSubmit((d) => updateSupplier.mutate({ id: editingSupplier!.id, data: d }))} className="space-y-4">
          <Field label="Supplier Business Name" error={editSupplierForm.formState.errors.name?.message}>
            <input {...editSupplierForm.register('name')} className={inputCls} />
          </Field>
          <Field label="Email Contact" error={editSupplierForm.formState.errors.email?.message}>
            <input {...editSupplierForm.register('email')} className={inputCls} />
          </Field>
          <Field label="Phone Contact" error={editSupplierForm.formState.errors.phone?.message}>
            <input {...editSupplierForm.register('phone')} className={inputCls} />
          </Field>
          <Field label="Address" error={editSupplierForm.formState.errors.address?.message}>
            <textarea {...editSupplierForm.register('address')} rows={2} className={`${inputCls} resize-none`} />
          </Field>
          <div className="flex justify-end gap-2 border-t pt-4">
            <button type="button" onClick={() => setEditingSupplier(null)} className="px-4 py-2 border rounded-lg hover:bg-gray-50 text-sm font-semibold">Cancel</button>
            <button type="submit" disabled={updateSupplier.isPending} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold disabled:opacity-50">
              {updateSupplier.isPending ? 'Saving...' : 'Save Supplier Details'}
            </button>
          </div>
        </form>
      </EditModal>

      {/* ── ADJUST STOCK MODAL (TRACKED AUDIT TRAIL) ────────────────────── */}
      <EditModal
        title={`Adjust Stock — ${adjustingProduct?.name}`}
        open={!!adjustingProduct}
        onClose={() => setAdjustingProduct(null)}
      >
        <div className="space-y-4">
          <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1.5 text-xs text-slate-500 font-semibold">
            <p>SKU Code: <span className="font-mono font-black text-slate-800">{adjustingProduct?.sku}</span></p>
            <p>Current Quantity: <span className="font-black text-slate-800">{adjustingProduct?.inventory?.quantity ?? 0} units</span></p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Adjustment Operation">
              <select
                value={adjustOp}
                onChange={(e) => setAdjustOp(e.target.value as any)}
                className={`${inputCls} bg-white`}
              >
                <option value="ADD">Add (+) Quantity (Procurement / Replenish)</option>
                <option value="SUBTRACT">Subtract (-) Quantity (Sales / Shrinkage)</option>
                <option value="SET">Set (=) Absolute Quantity (Inventory Count)</option>
              </select>
            </Field>

            <Field label="Adjustment Quantity">
              <input
                type="number"
                value={adjustQty}
                onChange={(e) => setAdjustQty(Math.max(0, parseInt(e.target.value) || 0))}
                className={inputCls}
                min={0}
              />
            </Field>

            <div className="col-span-2">
              <Field label="Reference Code (Purchase Order, Invoice, count code)">
                <input
                  type="text"
                  value={adjustRef}
                  onChange={(e) => setAdjustRef(e.target.value)}
                  placeholder="e.g. PO-MOUSE-05"
                  className={inputCls}
                />
              </Field>
            </div>

            <div className="col-span-2">
              <Field label="Reason / Annotation for History Log">
                <input
                  type="text"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="e.g. Received shipment from TechParts Global"
                  className={inputCls}
                />
              </Field>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t pt-4">
            <button type="button" onClick={() => setAdjustingProduct(null)} className="px-4 py-2 border rounded-lg hover:bg-gray-50 text-sm font-semibold">Cancel</button>
            <button
              onClick={() => {
                if (adjustOp === 'SUBTRACT' && adjustQty > (adjustingProduct?.inventory?.quantity ?? 0)) {
                  toast.error('Insufficient stock to complete subtraction.');
                  return;
                }
                updateStock.mutate({
                  id: adjustingProduct!.id,
                  qty: adjustQty,
                  op: adjustOp,
                  reason: adjustReason,
                  ref: adjustRef
                });
              }}
              disabled={updateStock.isPending}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-semibold disabled:opacity-50"
            >
              {updateStock.isPending ? 'Logging Movement...' : 'Apply Stock Change'}
            </button>
          </div>
        </div>
      </EditModal>

    </div>
  );
}
