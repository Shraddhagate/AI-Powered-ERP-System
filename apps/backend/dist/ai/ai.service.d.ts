import { PrismaService } from '../prisma/prisma.service';
interface ForecastPoint {
    period: string;
    actual?: number;
    forecast: number;
    confidence: number;
}
export declare class AiService {
    private prisma;
    constructor(prisma: PrismaService);
    getForecast(tenantId: string, productId?: string, periods?: number): Promise<ForecastPoint[]>;
    getInventoryForecast(tenantId: string): Promise<{
        productId: string;
        productName: string;
        sku: string;
        currentStock: number;
        reorderPoint: number;
        estimatedDaysUntilStockout: number;
        recommendedOrderQty: number;
        status: string;
    }[]>;
    getRevenueInsights(tenantId: string): Promise<{
        currentMonthRevenue: number;
        previousMonthRevenue: number;
        growthRate: number;
        trend: string;
        insights: string[];
    }>;
    private getMonthRevenue;
    private calculateTrend;
    private generateInsights;
}
export {};
