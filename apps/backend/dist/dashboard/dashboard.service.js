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
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let DashboardService = class DashboardService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getSummary(tenantId) {
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const [totalEmployees, totalProducts, lowStockCount, monthRevenue, lastMonthRevenue, monthExpenses, recentTransactions, accountBalance,] = await Promise.all([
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
    async getRevenueChart(tenantId, months = 12) {
        const start = new Date();
        start.setMonth(start.getMonth() - months);
        const transactions = await this.prisma.transaction.findMany({
            where: { tenantId, deletedAt: null, date: { gte: start } },
            select: { type: true, amount: true, date: true },
            orderBy: { date: 'asc' },
        });
        const monthly = {};
        for (const t of transactions) {
            const key = `${t.date.getFullYear()}-${String(t.date.getMonth() + 1).padStart(2, '0')}`;
            if (!monthly[key])
                monthly[key] = { income: 0, expense: 0 };
            if (t.type === 'INCOME')
                monthly[key].income += Number(t.amount);
            if (t.type === 'EXPENSE')
                monthly[key].expense += Number(t.amount);
        }
        return Object.entries(monthly)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([month, values]) => ({ month, ...values, profit: values.income - values.expense }));
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map