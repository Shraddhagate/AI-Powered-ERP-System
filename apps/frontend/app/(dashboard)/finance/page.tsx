'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { financeApi } from '@/lib/api';
import {
  journalEntrySchema,
  JournalEntryInput,
  createTransactionSchema,
  CreateTransactionInput,
} from '@/lib/validations';
import { Header } from '@/components/layout/header';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  Plus, X, CheckCircle, ArrowUpCircle, ArrowDownCircle, ArrowRightCircle,
  TrendingUp, PieChart, BarChart3, DollarSign
} from 'lucide-react';
import { SearchFilterBar } from '@/components/ui/search-filter-bar';
import {
  LineChart, Line, PieChart as RechartsPie, Pie,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';
import { z } from 'zod';

type Tab = 'dashboard' | 'transactions' | 'accounts' | 'journal' | 'balance';

const TX_ICONS = {
  INCOME: { icon: ArrowUpCircle, color: 'text-green-600' },
  EXPENSE: { icon: ArrowDownCircle, color: 'text-red-500' },
  TRANSFER: { icon: ArrowRightCircle, color: 'text-blue-500' },
};

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

// Account creation schema
const createAccountSchema = z.object({
  code: z.string().min(1, 'Code required'),
  name: z.string().min(1, 'Name required'),
  type: z.enum(['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE']),
  description: z.string().optional(),
});

type CreateAccountInput = z.infer<typeof createAccountSchema>;

export default function FinancePage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [showJournalForm, setShowJournalForm] = useState(false);
  const [showTxForm, setShowTxForm] = useState(false);
  const [showAccountForm, setShowAccountForm] = useState(false);
  const [txSearch, setTxSearch] = useState('');
  const [txTypeFilter, setTxTypeFilter] = useState('');

  // Handle Balance Sheet tab to navigate to dedicated route
  const handleTabClick = (newTab: Tab) => {
    if (newTab === 'balance') {
      router.push('/finance/balance-sheet');
      return;
    }
    setTab(newTab);
  };

  // Queries
  const { data: accounts } = useQuery({ queryKey: ['accounts'], queryFn: financeApi.getAccounts });
  const { data: journals } = useQuery({ queryKey: ['journals'], queryFn: () => financeApi.getJournals() });
  const { data: transactions, isLoading: loadingTx } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => financeApi.getTransactions(),
  });
  const { data: balance } = useQuery({ queryKey: ['balance'], queryFn: financeApi.getBalanceSummary });
  const { data: analytics } = useQuery({ queryKey: ['analytics'], queryFn: () => financeApi.getAnalytics(12) });

  // Transaction form
  const txForm = useForm<CreateTransactionInput>({
    resolver: zodResolver(createTransactionSchema),
    defaultValues: { type: 'INCOME', date: new Date().toISOString().split('T')[0] },
  });

  const createTx = useMutation({
    mutationFn: financeApi.createTransaction,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
      qc.invalidateQueries({ queryKey: ['balance'] });
      toast.success('Transaction recorded successfully');
      setShowTxForm(false);
      txForm.reset({ type: 'INCOME', date: new Date().toISOString().split('T')[0] });
    },
    onError: (err: any) => toast.error(String(err)),
  });

  // Journal form
  const journalForm = useForm<JournalEntryInput>({
    resolver: zodResolver(journalEntrySchema),
    defaultValues: { lines: [{ amount: 0 }, { amount: 0 }] },
  });

  const lines = journalForm.watch('lines');

  const createJournal = useMutation({
    mutationFn: financeApi.createJournal,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['journals'] });
      qc.invalidateQueries({ queryKey: ['balance'] });
      toast.success('Journal entry posted');
      setShowJournalForm(false);
      journalForm.reset();
    },
    onError: (err: any) => toast.error(String(err)),
  });

  // Account form
  const accountForm = useForm<CreateAccountInput>({
    resolver: zodResolver(createAccountSchema),
  });

  const createAccount = useMutation({
    mutationFn: financeApi.createAccount,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounts'] });
      toast.success('Account created successfully');
      setShowAccountForm(false);
      accountForm.reset();
    },
    onError: (err: any) => toast.error(String(err)),
  });

  const addLine = () => journalForm.setValue('lines', [...lines, { amount: 0 }]);
  const removeLine = (i: number) => journalForm.setValue('lines', lines.filter((_, idx) => idx !== i));

  // Data extraction
  const accountsList = Array.isArray(accounts) ? accounts : (accounts as any)?.data ?? [];
  const journalsList = (journals as any)?.data ?? [];
  const txList = (transactions as any)?.data ?? [];
  const bal = balance as any;
  const analytic = analytics as any;

  const filteredTx = useMemo(() => {
    const q = txSearch.toLowerCase();
    return txList.filter((t: any) => {
      const matchesSearch = !q || t.reference.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
      const matchesType = !txTypeFilter || t.type === txTypeFilter;
      return matchesSearch && matchesType;
    });
  }, [txList, txSearch, txTypeFilter]);

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { key: 'transactions', label: 'Transactions', icon: ArrowRightCircle },
    { key: 'accounts', label: 'Accounts', icon: DollarSign },
    { key: 'journal', label: 'Journal', icon: CheckCircle },
    { key: 'balance', label: 'Balance Sheet', icon: TrendingUp },
  ];

  return (
    <div>
      <Header title="Finance" subtitle="General Ledger, Transactions & Reports" />
      <div className="p-6 space-y-6">

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg overflow-x-auto w-fit">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => handleTabClick(key)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
                tab === key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* ── Dashboard ────────────────────────────────────────────────────────── */}
        {tab === 'dashboard' && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Revenue', value: analytic?.totalRevenue, icon: ArrowUpCircle, color: 'bg-green-50 text-green-700' },
                { label: 'Total Expenses', value: analytic?.totalExpense, icon: ArrowDownCircle, color: 'bg-red-50 text-red-700' },
                { label: 'Net Profit', value: analytic?.netProfit, icon: TrendingUp, color: 'bg-blue-50 text-blue-700' },
                { label: 'Total Assets', value: bal?.totalAssets, icon: DollarSign, color: 'bg-purple-50 text-purple-700' },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className={`rounded-xl border p-4 shadow-sm ${color}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium opacity-75 mb-1">{label}</p>
                      <p className="text-2xl font-bold">{formatCurrency(value ?? 0)}</p>
                    </div>
                    <Icon className="w-5 h-5 opacity-50" />
                  </div>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue & Expense Trend */}
              {analytic?.monthlyTrend && (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                  <h3 className="font-semibold text-gray-900 mb-4">Revenue & Expenses Trend</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={analytic.monthlyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                        formatter={(value) => formatCurrency(Number(value))}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="profit" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Top Expenses */}
              {analytic?.topExpenses && analytic.topExpenses.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                  <h3 className="font-semibold text-gray-900 mb-4">Top Expense Categories</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsPie data={analytic.topExpenses}>
                      <Pie
                        data={analytic.topExpenses}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {analytic.topExpenses.map((_: any, idx: number) => (
                          <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    </RechartsPie>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        )}
        {tab === 'transactions' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button onClick={() => setShowTxForm(!showTxForm)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors">
                <Plus className="w-4 h-4" /> New Transaction
              </button>
            </div>

            {showTxForm && (
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">Record Transaction</h3>
                <form onSubmit={txForm.handleSubmit((d) => createTx.mutate(d))} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Reference</label>
                      <input {...txForm.register('reference')} placeholder="TXN-001"
                        className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                      {txForm.formState.errors.reference && (
                        <p className="text-xs text-red-500 mt-0.5">{txForm.formState.errors.reference.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Type</label>
                      <select {...txForm.register('type')}
                        className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                        <option value="INCOME">Income</option>
                        <option value="EXPENSE">Expense</option>
                        <option value="TRANSFER">Transfer</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Amount</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                        <input {...txForm.register('amount', { valueAsNumber: true })} type="number" step="0.01" placeholder="0.00"
                          className="w-full border rounded-lg pl-7 pr-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                      </div>
                      {txForm.formState.errors.amount && (
                        <p className="text-xs text-red-500 mt-0.5">{txForm.formState.errors.amount.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
                      <input {...txForm.register('date')} type="date"
                        className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>

                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                      <input {...txForm.register('description')} placeholder="e.g. Monthly SaaS revenue"
                        className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                      {txForm.formState.errors.description && (
                        <p className="text-xs text-red-500 mt-0.5">{txForm.formState.errors.description.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowTxForm(false)}
                      className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">
                      Cancel
                    </button>
                    <button type="submit" disabled={createTx.isPending}
                      className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
                      {createTx.isPending ? 'Saving...' : 'Save Transaction'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <SearchFilterBar
              search={txSearch}
              onSearchChange={setTxSearch}
              searchPlaceholder="Search by reference or description…"
              filters={[{
                key: 'type',
                placeholder: 'All Types',
                options: [
                  { value: 'INCOME', label: 'Income' },
                  { value: 'EXPENSE', label: 'Expense' },
                  { value: 'TRANSFER', label: 'Transfer' },
                ],
              }]}
              filterValues={{ type: txTypeFilter }}
              onFilterChange={(_, v) => setTxTypeFilter(v)}
              resultCount={filteredTx.length}
              totalCount={txList.length}
            />

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              {loadingTx ? (
                <div className="p-8 text-center">
                  <div className="inline-block w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      {['Reference', 'Description', 'Type', 'Amount', 'Date'].map((h) => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredTx.map((t: any) => {
                      const { icon: Icon, color } = TX_ICONS[t.type as keyof typeof TX_ICONS] ?? TX_ICONS.TRANSFER;
                      return (
                        <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 font-mono text-xs text-gray-500">{t.reference}</td>
                          <td className="px-4 py-3 text-gray-700">{t.description}</td>
                          <td className="px-4 py-3">
                            <span className={`flex items-center gap-1.5 text-xs font-medium ${color}`}>
                              <Icon className="w-3.5 h-3.5" />
                              {t.type}
                            </span>
                          </td>
                          <td className={`px-4 py-3 font-semibold ${t.type === 'INCOME' ? 'text-green-600' : t.type === 'EXPENSE' ? 'text-red-500' : 'text-blue-600'}`}>
                            {t.type === 'EXPENSE' ? '-' : '+'}{formatCurrency(Number(t.amount))}
                          </td>
                          <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(t.date)}</td>
                        </tr>
                      );
                    })}
                    {filteredTx.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-12 text-center">
                          <ArrowUpCircle className="w-10 h-10 mx-auto text-gray-200 mb-2" />
                          {txList.length === 0 ? (
                            <>
                              <p className="text-gray-400 text-sm">No transactions yet</p>
                              <button onClick={() => setShowTxForm(true)} className="mt-2 text-blue-600 text-sm hover:underline">
                                Record your first transaction
                              </button>
                            </>
                          ) : (
                            <p className="text-gray-400 text-sm">No transactions match your search</p>
                          )}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ── Accounts ────────────────────────────────────────────────────────── */}
        {tab === 'accounts' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setShowAccountForm(!showAccountForm)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" /> New Account
              </button>
            </div>

            {showAccountForm && (
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">Create Account</h3>
                <form onSubmit={accountForm.handleSubmit((d) => createAccount.mutate(d))} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Code</label>
                      <input
                        {...accountForm.register('code')}
                        placeholder="1001"
                        className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      {accountForm.formState.errors.code && (
                        <p className="text-xs text-red-500 mt-0.5">{accountForm.formState.errors.code.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Name</label>
                      <input
                        {...accountForm.register('name')}
                        placeholder="Cash"
                        className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      {accountForm.formState.errors.name && (
                        <p className="text-xs text-red-500 mt-0.5">{accountForm.formState.errors.name.message}</p>
                      )}
                    </div>

                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-gray-600 mb-1">Type</label>
                      <select
                        {...accountForm.register('type')}
                        className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                      >
                        <option value="">Select type…</option>
                        <option value="ASSET">Asset</option>
                        <option value="LIABILITY">Liability</option>
                        <option value="EQUITY">Equity</option>
                        <option value="REVENUE">Revenue</option>
                        <option value="EXPENSE">Expense</option>
                      </select>
                      {accountForm.formState.errors.type && (
                        <p className="text-xs text-red-500 mt-0.5">{accountForm.formState.errors.type.message}</p>
                      )}
                    </div>

                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-gray-600 mb-1">Description (Optional)</label>
                      <input
                        {...accountForm.register('description')}
                        placeholder="e.g. Main cash account"
                        className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAccountForm(false)}
                      className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={createAccount.isPending}
                      className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                      {createAccount.isPending ? 'Creating...' : 'Create Account'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">Chart of Accounts</h2>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {['Code', 'Name', 'Type', 'Balance'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {accountsList.map((acc: any) => (
                    <tr key={acc.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-gray-500">{acc.code}</td>
                      <td className="px-4 py-3 font-medium">{acc.name}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium">{acc.type}</span>
                      </td>
                      <td className="px-4 py-3 font-semibold">{formatCurrency(Number(acc.balance))}</td>
                    </tr>
                  ))}
                  {accountsList.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-gray-400 text-sm">
                        No accounts yet. Create one to get started.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Journal ──────────────────────────────────────────────────────── */}
        {tab === 'journal' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button onClick={() => setShowJournalForm(!showJournalForm)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors">
                <Plus className="w-4 h-4" /> New Journal Entry
              </button>
            </div>

            {showJournalForm && (
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">New Journal Entry</h3>
                <form onSubmit={journalForm.handleSubmit((d) => createJournal.mutate(d))} className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Reference</label>
                      <input {...journalForm.register('reference')} placeholder="JE-2024-001"
                        className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
                      <input {...journalForm.register('date')} type="date"
                        className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                      <input {...journalForm.register('description')}
                        className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs font-medium text-gray-600">Lines — Debits must equal Credits</label>
                      <button type="button" onClick={addLine}
                        className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                        <Plus className="w-3 h-3" /> Add line
                      </button>
                    </div>
                    {lines.map((_, i) => (
                      <div key={i} className="flex gap-2 mb-2">
                        <select {...journalForm.register(`lines.${i}.debitAccountId`)}
                          className="flex-1 border rounded-lg px-2 py-1.5 text-sm bg-white">
                          <option value="">Debit account…</option>
                          {accountsList.map((a: any) => <option key={a.id} value={a.id}>{a.code} — {a.name}</option>)}
                        </select>
                        <select {...journalForm.register(`lines.${i}.creditAccountId`)}
                          className="flex-1 border rounded-lg px-2 py-1.5 text-sm bg-white">
                          <option value="">Credit account…</option>
                          {accountsList.map((a: any) => <option key={a.id} value={a.id}>{a.code} — {a.name}</option>)}
                        </select>
                        <input {...journalForm.register(`lines.${i}.amount`, { valueAsNumber: true })}
                          type="number" step="0.01" placeholder="0.00"
                          className="w-28 border rounded-lg px-2 py-1.5 text-sm" />
                        {lines.length > 2 && (
                          <button type="button" onClick={() => removeLine(i)} className="text-red-400 hover:text-red-600 transition-colors">
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowJournalForm(false)}
                      className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
                    <button type="submit" disabled={createJournal.isPending}
                      className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
                      {createJournal.isPending ? 'Posting...' : 'Post Entry'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {['Reference', 'Description', 'Date', 'Status'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {journalsList.map((j: any) => (
                    <tr key={j.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-xs text-gray-500">{j.reference}</td>
                      <td className="px-4 py-3 text-gray-700">{j.description}</td>
                      <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(j.date)}</td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1 text-green-600 text-xs font-medium">
                          <CheckCircle className="w-3.5 h-3.5" /> {j.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {journalsList.length === 0 && (
                    <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400 text-sm">No journal entries yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Balance Sheet ─────────────────────────────────────────────────── */}
        {tab === 'balance' && bal && (
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Total Assets', value: bal.totalAssets, bg: 'bg-blue-50', text: 'text-blue-700' },
              { label: 'Total Liabilities', value: bal.totalLiabilities, bg: 'bg-red-50', text: 'text-red-600' },
              { label: 'Total Equity', value: bal.totalEquity, bg: 'bg-purple-50', text: 'text-purple-700' },
              { label: 'Total Revenue', value: bal.totalRevenue, bg: 'bg-green-50', text: 'text-green-700' },
              { label: 'Total Expenses', value: bal.totalExpenses, bg: 'bg-orange-50', text: 'text-orange-600' },
              { label: 'Net Income', value: bal.netIncome, bg: bal.netIncome >= 0 ? 'bg-green-50' : 'bg-red-50', text: bal.netIncome >= 0 ? 'text-green-700' : 'text-red-600' },
            ].map(({ label, value, bg, text }) => (
              <div key={label} className={`rounded-xl border p-5 shadow-sm ${bg}`}>
                <p className="text-sm text-gray-500 mb-1">{label}</p>
                <p className={`text-2xl font-bold ${text}`}>{formatCurrency(value ?? 0)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
