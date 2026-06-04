import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getSummary(tenantId: string) {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const [
      totalEmployees,
      totalProducts,
      lowStockCount,
      monthRevenue,
      lastMonthRevenue,
      monthExpenses,
      recentTransactions,
      accountBalance,
    ] = await Promise.all([
      this.prisma.employee.count({ where: { tenantId, deletedAt: null, isActive: true } }),

      this.prisma.product.count({ where: { tenantId, deletedAt: null, isActive: true } }),

      this.prisma.inventory.count({
        where: { tenantId, quantity: { lte: 0 } },
      }).catch(() => 0),

      this.prisma.transaction.aggregate({
        where: { tenantId, type: 'INCOME', deletedAt: null, date: { gte: monthStart } },
        _sum: { amount: true },
      }),

      this.prisma.transaction.aggregate({
        where: {
          tenantId,
          type: 'INCOME',
          deletedAt: null,
          date: { gte: lastMonthStart, lt: monthStart },
        },
        _sum: { amount: true },
      }),

      this.prisma.transaction.aggregate({
        where: { tenantId, type: 'EXPENSE', deletedAt: null, date: { gte: monthStart } },
        _sum: { amount: true },
      }),

      this.prisma.transaction.findMany({
        where: { tenantId, deletedAt: null },
        orderBy: { date: 'desc' },
        take: 5,
      }),

      this.prisma.account.aggregate({
        where: { tenantId, type: 'ASSET', deletedAt: null },
        _sum: { balance: true },
      }),
    ]);

    const revenue = Number(monthRevenue._sum.amount) || 0;
    const prevRevenue = Number(lastMonthRevenue._sum.amount) || 0;
    const expenses = Number(monthExpenses._sum.amount) || 0;
    const revenueGrowth = prevRevenue > 0 ? ((revenue - prevRevenue) / prevRevenue) * 100 : 0;

    return {
      kpis: {
        revenue: { value: revenue, growth: Math.round(revenueGrowth * 10) / 10 },
        expenses: { value: expenses },
        netProfit: { value: revenue - expenses },
        totalAssets: { value: Number(accountBalance._sum.balance) || 0 },
        employees: { value: totalEmployees },
        products: { value: totalProducts },
      },
      recentTransactions,
    };
  }

  async getRevenueChart(tenantId: string, months = 12) {
    const start = new Date();
    start.setMonth(start.getMonth() - months);

    const transactions = await this.prisma.transaction.findMany({
      where: { tenantId, deletedAt: null, date: { gte: start } },
      select: { type: true, amount: true, date: true },
      orderBy: { date: 'asc' },
    });

    const monthly: Record<string, { income: number; expense: number }> = {};

    for (const t of transactions) {
      const key = `${t.date.getFullYear()}-${String(t.date.getMonth() + 1).padStart(2, '0')}`;
      if (!monthly[key]) monthly[key] = { income: 0, expense: 0 };
      if (t.type === 'INCOME') monthly[key].income += Number(t.amount);
      if (t.type === 'EXPENSE') monthly[key].expense += Number(t.amount);
    }

    return Object.entries(monthly)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, values]) => ({ month, ...values, profit: values.income - values.expense }));
  }
}
