import { PrismaService } from '../prisma/prisma.service';
export declare class DashboardService {
    private prisma;
    constructor(prisma: PrismaService);
    getSummary(tenantId: string): Promise<{
        kpis: {
            revenue: {
                value: number;
                growth: number;
            };
            expenses: {
                value: number;
            };
            netProfit: {
                value: number;
            };
            totalAssets: {
                value: number;
            };
            employees: {
                value: number;
            };
            products: {
                value: number;
            };
        };
        recentTransactions: {
            type: import(".prisma/client").$Enums.TransactionType;
            description: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            reference: string;
            date: Date;
        }[];
    }>;
    getRevenueChart(tenantId: string, months?: number): Promise<{
        profit: number;
        income: number;
        expense: number;
        month: string;
    }[]>;
}
