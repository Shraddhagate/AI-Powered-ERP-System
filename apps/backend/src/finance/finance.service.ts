import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { CreateJournalDto } from './dto/create-journal.dto';
import { CreateTransactionDto } from './dto/create-transaction.dto';

@Injectable()
export class FinanceService {
  constructor(private prisma: PrismaService) {}

  // ── Accounts ──────────────────────────────────────────────────────────────

  async createAccount(tenantId: string, dto: CreateAccountDto) {
    return this.prisma.account.create({
      data: { ...dto, tenantId },
    });
  }

  async getAccounts(tenantId: string) {
    return this.prisma.account.findMany({
      where: { tenantId, deletedAt: null, isActive: true },
      orderBy: { code: 'asc' },
    });
  }

  // ── Journal Entries ───────────────────────────────────────────────────────

  async createJournalEntry(tenantId: string, dto: CreateJournalDto) {
    const totalDebits = dto.lines
      .filter((l) => l.debitAccountId)
      .reduce((sum, l) => sum + l.amount, 0);
    const totalCredits = dto.lines
      .filter((l) => l.creditAccountId)
      .reduce((sum, l) => sum + l.amount, 0);

    if (Math.abs(totalDebits - totalCredits) > 0.01) {
      throw new BadRequestException(
        `Journal entry is unbalanced: debits ${totalDebits} ≠ credits ${totalCredits}`,
      );
    }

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
        include: { lines: true },
      });

      // Update account balances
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

    return entry;
  }

  async getJournalEntries(tenantId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.journalEntry.findMany({
        where: { tenantId, deletedAt: null },
        include: { lines: { include: { debitAccount: true, creditAccount: true } } },
        orderBy: { date: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.journalEntry.count({ where: { tenantId, deletedAt: null } }),
    ]);
    return { data, total, page, limit, pages: Math.ceil(total / limit) };
  }

  // ── Transactions ──────────────────────────────────────────────────────────

  async createTransaction(tenantId: string, dto: CreateTransactionDto) {
    return this.prisma.transaction.create({
      data: {
        reference: dto.reference,
        type: dto.type,
        amount: new Prisma.Decimal(dto.amount),
        description: dto.description,
        date: new Date(dto.date),
        tenantId,
      },
    });
  }

  async getTransactions(tenantId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where: { tenantId, deletedAt: null },
        orderBy: { date: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.transaction.count({ where: { tenantId, deletedAt: null } }),
    ]);
    return { data, total, page, limit, pages: Math.ceil(total / limit) };
  }

  // ── Reports ───────────────────────────────────────────────────────────────

  async getBalanceSummary(tenantId: string) {
    const accounts = await this.prisma.account.findMany({
      where: { tenantId, deletedAt: null, isActive: true },
      select: { type: true, balance: true },
    });

    const summary = accounts.reduce(
      (acc, a) => {
        const key = a.type.toLowerCase();
        acc[key] = (acc[key] || 0) + Number(a.balance);
        return acc;
      },
      {} as Record<string, number>,
    );

    return {
      totalAssets: summary.asset || 0,
      totalLiabilities: summary.liability || 0,
      totalEquity: summary.equity || 0,
      totalRevenue: summary.revenue || 0,
      totalExpenses: summary.expense || 0,
      netIncome: (summary.revenue || 0) - (summary.expense || 0),
    };
  }

  async getAnalytics(tenantId: string, months = 12) {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);

    // Monthly revenue & expenses
    const transactions = await this.prisma.transaction.findMany({
      where: {
        tenantId,
        deletedAt: null,
        date: { gte: startDate },
      },
      orderBy: { date: 'asc' },
    });

    const monthlyData: Record<string, { revenue: number; expense: number }> = {};
    transactions.forEach((tx) => {
      const monthKey = tx.date.toISOString().split('T')[0].slice(0, 7); // YYYY-MM
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { revenue: 0, expense: 0 };
      }
      const amount = Number(tx.amount);
      if (tx.type === 'INCOME') monthlyData[monthKey].revenue += amount;
      else if (tx.type === 'EXPENSE') monthlyData[monthKey].expense += amount;
    });

    const monthlyTrend = Object.entries(monthlyData).map(([month, data]) => ({
      month,
      revenue: data.revenue,
      expense: data.expense,
      profit: data.revenue - data.expense,
    }));

    // Total revenue & expenses
    const totalRevenue = monthlyData &&
      Object.values(monthlyData).reduce((sum, m) => sum + m.revenue, 0);
    const totalExpense = monthlyData &&
      Object.values(monthlyData).reduce((sum, m) => sum + m.expense, 0);

    // Top expense categories (by description pattern)
    const expenseByCategory: Record<string, number> = {};
    transactions
      .filter((t) => t.type === 'EXPENSE')
      .forEach((tx) => {
        const category = tx.description.split(' ')[0] || 'Other';
        expenseByCategory[category] = (expenseByCategory[category] || 0) + Number(tx.amount);
      });

    const topExpenses = Object.entries(expenseByCategory)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    return {
      totalRevenue,
      totalExpense,
      netProfit: totalRevenue - totalExpense,
      monthlyTrend,
      topExpenses,
    };
  }

  // Detailed balance sheet with breakdowns and validation
  async getBalanceSheet(tenantId: string) {
    const accounts = await this.prisma.account.findMany({
      where: { tenantId, deletedAt: null, isActive: true },
      orderBy: { code: 'asc' },
    });

    const inferCategory = (name: string) => {
      const n = name.toLowerCase();
      if (n.includes('cash')) return 'Cash';
      if (n.includes('inventory')) return 'Inventory';
      if (n.includes('receivable')) return 'Accounts Receivable';
      if (n.includes('payable')) return 'Accounts Payable';
      if (n.includes('loan')) return 'Loan';
      if (n.includes('equity') || n.includes('owner') || n.includes('stock')) return 'Equity';
      return 'Other';
    };

    const assets = accounts
      .filter((a) => a.type === 'ASSET')
      .map((a) => ({ id: a.id, name: a.name, category: inferCategory(a.name), amount: Number(a.balance) }));

    const liabilities = accounts
      .filter((a) => a.type === 'LIABILITY')
      .map((a) => ({ id: a.id, name: a.name, type: inferCategory(a.name), amount: Number(a.balance) }));

    const equity = accounts
      .filter((a) => a.type === 'EQUITY')
      .map((a) => ({ id: a.id, source: a.name, amount: Number(a.balance) }));

    const totalAssets = assets.reduce((s, x) => s + x.amount, 0);
    const totalLiabilities = liabilities.reduce((s, x) => s + x.amount, 0);
    const totalEquity = equity.reduce((s, x) => s + x.amount, 0);

    const balanced = Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 0.01;

    return {
      assets,
      liabilities,
      equity,
      totals: { totalAssets, totalLiabilities, totalEquity },
      balanced,
      equationDiff: totalAssets - (totalLiabilities + totalEquity),
    };
  }

  // Expense distribution by category for given months window
  async getExpenseDistribution(tenantId: string, months = 12) {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);

    const expenses = await this.prisma.transaction.findMany({
      where: { tenantId, deletedAt: null, type: 'EXPENSE', date: { gte: startDate } },
      orderBy: { date: 'asc' },
    });

    const buckets: Record<string, number> = { Salary: 0, Infrastructure: 0, Marketing: 0, Operations: 0, Other: 0 };
    expenses.forEach((e) => {
      const desc = (e.description || '').toLowerCase();
      const amt = Number(e.amount);
      if (desc.includes('salary') || desc.includes('payroll')) buckets.Salary += amt;
      else if (desc.includes('infra') || desc.includes('hosting') || desc.includes('cloud')) buckets.Infrastructure += amt;
      else if (desc.includes('marketing') || desc.includes('ads') || desc.includes('campaign')) buckets.Marketing += amt;
      else if (desc.includes('office') || desc.includes('ops') || desc.includes('operation') || desc.includes('utilities')) buckets.Operations += amt;
      else buckets.Other += amt;
    });

    const total = Object.values(buckets).reduce((s, v) => s + v, 0);
    const distribution = Object.entries(buckets).map(([name, value]) => ({ name, value, percent: total ? (value / total) * 100 : 0 }));

    return { totalExpense: total, distribution };
  }
}
