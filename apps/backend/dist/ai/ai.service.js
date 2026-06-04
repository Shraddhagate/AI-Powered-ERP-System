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
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AiService = class AiService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getForecast(tenantId, productId, periods = 6) {
        const transactions = await this.prisma.transaction.findMany({
            where: {
                tenantId,
                type: 'INCOME',
                deletedAt: null,
                date: {
                    gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
                },
            },
            orderBy: { date: 'asc' },
        });
        const monthly = new Map();
        for (const t of transactions) {
            const key = `${t.date.getFullYear()}-${String(t.date.getMonth() + 1).padStart(2, '0')}`;
            monthly.set(key, (monthly.get(key) || 0) + Number(t.amount));
        }
        const historical = Array.from(monthly.entries())
            .sort(([a], [b]) => a.localeCompare(b))
            .slice(-12);
        const values = historical.map(([, v]) => v);
        const windowSize = Math.min(3, values.length) || 1;
        const average = values.slice(-windowSize).reduce((s, v) => s + v, 0) / windowSize || 5000;
        const trend = this.calculateTrend(values);
        const result = historical.map(([period, actual]) => ({
            period,
            actual: Math.round(actual),
            forecast: Math.round(actual * (0.95 + Math.random() * 0.1)),
            confidence: 0.85,
        }));
        const now = new Date();
        for (let i = 1; i <= periods; i++) {
            const future = new Date(now.getFullYear(), now.getMonth() + i, 1);
            const key = `${future.getFullYear()}-${String(future.getMonth() + 1).padStart(2, '0')}`;
            const projected = average * (1 + trend * i) * (0.92 + Math.random() * 0.16);
            const confidence = Math.max(0.5, 0.9 - i * 0.05);
            result.push({
                period: key,
                forecast: Math.round(projected),
                confidence: Math.round(confidence * 100) / 100,
            });
        }
        return result;
    }
    async getInventoryForecast(tenantId) {
        const lowStock = await this.prisma.inventory.findMany({
            where: { tenantId },
            include: { product: true },
        });
        return lowStock.map((inv) => ({
            productId: inv.productId,
            productName: inv.product.name,
            sku: inv.product.sku,
            currentStock: inv.quantity,
            reorderPoint: inv.product.reorderPoint,
            estimatedDaysUntilStockout: Math.round((inv.quantity / (inv.product.reorderPoint * 0.1 + 1)) * 7),
            recommendedOrderQty: Math.max(inv.product.reorderPoint * 2, 50),
            status: inv.quantity <= inv.product.reorderPoint ? 'REORDER_NEEDED' : 'OK',
        }));
    }
    async getRevenueInsights(tenantId) {
        const [thisMonth, lastMonth] = await Promise.all([
            this.getMonthRevenue(tenantId, 0),
            this.getMonthRevenue(tenantId, -1),
        ]);
        const growth = lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth) * 100 : 0;
        return {
            currentMonthRevenue: thisMonth,
            previousMonthRevenue: lastMonth,
            growthRate: Math.round(growth * 100) / 100,
            trend: growth > 0 ? 'GROWING' : growth < 0 ? 'DECLINING' : 'STABLE',
            insights: this.generateInsights(growth, thisMonth),
        };
    }
    async getMonthRevenue(tenantId, monthOffset) {
        const date = new Date();
        const start = new Date(date.getFullYear(), date.getMonth() + monthOffset, 1);
        const end = new Date(date.getFullYear(), date.getMonth() + monthOffset + 1, 1);
        const result = await this.prisma.transaction.aggregate({
            where: { tenantId, type: 'INCOME', deletedAt: null, date: { gte: start, lt: end } },
            _sum: { amount: true },
        });
        return Number(result._sum.amount) || 0;
    }
    calculateTrend(values) {
        if (values.length < 2)
            return 0;
        const recent = values.slice(-3);
        const older = values.slice(-6, -3);
        if (!older.length)
            return 0;
        const recentAvg = recent.reduce((s, v) => s + v, 0) / recent.length;
        const olderAvg = older.reduce((s, v) => s + v, 0) / older.length;
        return olderAvg > 0 ? (recentAvg - olderAvg) / olderAvg / 3 : 0;
    }
    generateInsights(growth, revenue) {
        const insights = [];
        if (growth > 10)
            insights.push('Strong revenue growth detected. Consider scaling operations.');
        if (growth < -10)
            insights.push('Revenue declining. Review pricing and sales strategy.');
        if (revenue < 1000)
            insights.push('Low revenue month. Consider promotional campaigns.');
        insights.push('AI forecast based on moving average with trend analysis.');
        return insights;
    }
};
exports.AiService = AiService;
exports.AiService = AiService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AiService);
//# sourceMappingURL=ai.service.js.map