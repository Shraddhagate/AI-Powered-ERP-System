import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private dashboardService;
    constructor(dashboardService: DashboardService);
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
    getRevenueChart(tenantId: string, months: number): Promise<{
        profit: number;
        income: number;
        expense: number;
        month: string;
    }[]>;
}
