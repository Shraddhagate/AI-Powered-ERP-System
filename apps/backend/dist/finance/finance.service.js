"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinanceService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let FinanceService = class FinanceService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createAccount(tenantId, dto) {
        return this.prisma.account.create({
            data: { ...dto, tenantId },
        });
    }
    async getAccounts(tenantId) {
        return this.prisma.account.findMany({
            where: { tenantId, deletedAt: null, isActive: true },
            orderBy: { code: 'asc' },
        });
    }
    async createJournalEntry(tenantId, dto) {
        const totalDebits = dto.lines
            .filter((l) => l.debitAccountId)
            .reduce((sum, l) => sum + l.amount, 0);
        const totalCredits = dto.lines
            .filter((l) => l.creditAccountId)
            .reduce((sum, l) => sum + l.amount, 0);
        if (Math.abs(totalDebits - totalCredits) > 0.01) {
            throw new common_1.BadRequestException(`Journal entry is unbalanced: debits ${totalDebits} ≠ credits ${totalCredits}`);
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
                            amount: new client_1.Prisma.Decimal(l.amount),
                            description: l.description,
                        })),
                    },
                },
                include: { lines: true },
            });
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
    async getJournalEntries(tenantId, page = 1, limit = 20) {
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
    async createTransaction(tenantId, dto) {
        return this.prisma.transaction.create({
            data: {
                reference: dto.reference,
                type: dto.type,
                amount: new client_1.Prisma.Decimal(dto.amount),
                description: dto.description,
                date: new Date(dto.date),
                tenantId,
            },
        });
    }
    async getTransactions(tenantId, page = 1, limit = 20) {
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
    async getBalanceSummary(tenantId) {
        const accounts = await this.prisma.account.findMany({
            where: { tenantId, deletedAt: null, isActive: true },
            select: { type: true, balance: true },
        });
        const summary = accounts.reduce((acc, a) => {
            const key = a.type.toLowerCase();
            acc[key] = (acc[key] || 0) + Number(a.balance);
            return acc;
        }, {});
        return {
            totalAssets: summary.asset || 0,
            totalLiabilities: summary.liability || 0,
            totalEquity: summary.equity || 0,
            totalRevenue: summary.revenue || 0,
            totalExpenses: summary.expense || 0,
            netIncome: (summary.revenue || 0) - (summary.expense || 0),
        };
    }
    async getAnalytics(tenantId, months = 12) {
        const now = new Date();
        const startDate = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);
        const transactions = await this.prisma.transaction.findMany({
            where: {
                tenantId,
                deletedAt: null,
                date: { gte: startDate },
            },
            orderBy: { date: 'asc' },
        });
        const monthlyData = {};
        transactions.forEach((tx) => {
            const monthKey = tx.date.toISOString().split('T')[0].slice(0, 7);
            if (!monthlyData[monthKey]) {
                monthlyData[monthKey] = { revenue: 0, expense: 0 };
            }
            const amount = Number(tx.amount);
            if (tx.type === 'INCOME')
                monthlyData[monthKey].revenue += amount;
            else if (tx.type === 'EXPENSE')
                monthlyData[monthKey].expense += amount;
        });
        const monthlyTrend = Object.entries(monthlyData).map(([month, data]) => ({
            month,
            revenue: data.revenue,
            expense: data.expense,
            profit: data.revenue - data.expense,
        }));
        const totalRevenue = monthlyData &&
            Object.values(monthlyData).reduce((sum, m) => sum + m.revenue, 0);
        const totalExpense = monthlyData &&
            Object.values(monthlyData).reduce((sum, m) => sum + m.expense, 0);
        const expenseByCategory = {};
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
    async getBalanceSheet(tenantId) {
        const accounts = await this.prisma.account.findMany({
            where: { tenantId, deletedAt: null, isActive: true },
            orderBy: { code: 'asc' },
        });
        const inferCategory = (name) => {
            const n = name.toLowerCase();
            if (n.includes('cash'))
                return 'Cash';
            if (n.includes('inventory'))
                return 'Inventory';
            if (n.includes('receivable'))
                return 'Accounts Receivable';
            if (n.includes('payable'))
                return 'Accounts Payable';
            if (n.includes('loan'))
                return 'Loan';
            if (n.includes('equity') || n.includes('owner') || n.includes('stock'))
                return 'Equity';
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
    async getExpenseDistribution(tenantId, months = 12) {
        const now = new Date();
        const startDate = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);
        const expenses = await this.prisma.transaction.findMany({
            where: { tenantId, deletedAt: null, type: 'EXPENSE', date: { gte: startDate } },
            orderBy: { date: 'asc' },
        });
        const buckets = { Salary: 0, Infrastructure: 0, Marketing: 0, Operations: 0, Other: 0 };
        expenses.forEach((e) => {
            const desc = (e.description || '').toLowerCase();
            const amt = Number(e.amount);
            if (desc.includes('salary') || desc.includes('payroll'))
                buckets.Salary += amt;
            else if (desc.includes('infra') || desc.includes('hosting') || desc.includes('cloud'))
                buckets.Infrastructure += amt;
            else if (desc.includes('marketing') || desc.includes('ads') || desc.includes('campaign'))
                buckets.Marketing += amt;
            else if (desc.includes('office') || desc.includes('ops') || desc.includes('operation') || desc.includes('utilities'))
                buckets.Operations += amt;
            else
                buckets.Other += amt;
        });
        const total = Object.values(buckets).reduce((s, v) => s + v, 0);
        const distribution = Object.entries(buckets).map(([name, value]) => ({ name, value, percent: total ? (value / total) * 100 : 0 }));
        return { totalExpense: total, distribution };
    }
};
exports.FinanceService = FinanceService;
exports.FinanceService = FinanceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FinanceService);
//# sourceMappingURL=finance.service.js.map