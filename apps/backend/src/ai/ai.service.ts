import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface ForecastPoint {
  period: string;
  actual?: number;
  forecast: number;
  confidence: number;
}

@Injectable()
export class AiService {
  constructor(private prisma: PrismaService) {}

  async getForecast(tenantId: string, productId?: string, periods = 6): Promise<ForecastPoint[]> {
    // Simple Moving Average forecast using historical transaction data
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

    // Aggregate by month
    const monthly = new Map<string, number>();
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

    // Generate forecast with slight trend + noise
    const trend = this.calculateTrend(values);
    const result: ForecastPoint[] = historical.map(([period, actual]) => ({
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

  async getInventoryForecast(tenantId: string) {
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

  async getRevenueInsights(tenantId: string) {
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

  private async getMonthRevenue(tenantId: string, monthOffset: number): Promise<number> {
    const date = new Date();
    const start = new Date(date.getFullYear(), date.getMonth() + monthOffset, 1);
    const end = new Date(date.getFullYear(), date.getMonth() + monthOffset + 1, 1);

    const result = await this.prisma.transaction.aggregate({
      where: { tenantId, type: 'INCOME', deletedAt: null, date: { gte: start, lt: end } },
      _sum: { amount: true },
    });

    return Number(result._sum.amount) || 0;
  }

  private calculateTrend(values: number[]): number {
    if (values.length < 2) return 0;
    const recent = values.slice(-3);
    const older = values.slice(-6, -3);
    if (!older.length) return 0;
    const recentAvg = recent.reduce((s, v) => s + v, 0) / recent.length;
    const olderAvg = older.reduce((s, v) => s + v, 0) / older.length;
    return olderAvg > 0 ? (recentAvg - olderAvg) / olderAvg / 3 : 0;
  }

  private generateInsights(growth: number, revenue: number): string[] {
    const insights: string[] = [];
    if (growth > 10) insights.push('Strong revenue growth detected. Consider scaling operations.');
    if (growth < -10) insights.push('Revenue declining. Review pricing and sales strategy.');
    if (revenue < 1000) insights.push('Low revenue month. Consider promotional campaigns.');
    insights.push('AI forecast based on moving average with trend analysis.');
    return insights;
  }
}
