import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { CreateJournalDto } from './dto/create-journal.dto';
import { CreateTransactionDto } from './dto/create-transaction.dto';
export declare class FinanceService {
    private prisma;
    constructor(prisma: PrismaService);
    createAccount(tenantId: string, dto: CreateAccountDto): Promise<{
        name: string;
        type: import(".prisma/client").$Enums.AccountType;
        description: string | null;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        code: string;
        balance: Prisma.Decimal;
    }>;
    getAccounts(tenantId: string): Promise<{
        name: string;
        type: import(".prisma/client").$Enums.AccountType;
        description: string | null;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        code: string;
        balance: Prisma.Decimal;
    }[]>;
    createJournalEntry(tenantId: string, dto: CreateJournalDto): Promise<{
        lines: {
            description: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            debitAccountId: string | null;
            creditAccountId: string | null;
            amount: Prisma.Decimal;
            journalEntryId: string;
        }[];
    } & {
        description: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        reference: string;
        date: Date;
        status: import(".prisma/client").$Enums.EntryStatus;
    }>;
    getJournalEntries(tenantId: string, page?: number, limit?: number): Promise<{
        data: ({
            lines: ({
                debitAccount: {
                    name: string;
                    type: import(".prisma/client").$Enums.AccountType;
                    description: string | null;
                    id: string;
                    isActive: boolean;
                    createdAt: Date;
                    updatedAt: Date;
                    deletedAt: Date | null;
                    tenantId: string;
                    code: string;
                    balance: Prisma.Decimal;
                } | null;
                creditAccount: {
                    name: string;
                    type: import(".prisma/client").$Enums.AccountType;
                    description: string | null;
                    id: string;
                    isActive: boolean;
                    createdAt: Date;
                    updatedAt: Date;
                    deletedAt: Date | null;
                    tenantId: string;
                    code: string;
                    balance: Prisma.Decimal;
                } | null;
            } & {
                description: string | null;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                debitAccountId: string | null;
                creditAccountId: string | null;
                amount: Prisma.Decimal;
                journalEntryId: string;
            })[];
        } & {
            description: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            reference: string;
            date: Date;
            status: import(".prisma/client").$Enums.EntryStatus;
        })[];
        total: number;
        page: number;
        limit: number;
        pages: number;
    }>;
    createTransaction(tenantId: string, dto: CreateTransactionDto): Promise<{
        type: import(".prisma/client").$Enums.TransactionType;
        description: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        amount: Prisma.Decimal;
        reference: string;
        date: Date;
    }>;
    getTransactions(tenantId: string, page?: number, limit?: number): Promise<{
        data: {
            type: import(".prisma/client").$Enums.TransactionType;
            description: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            amount: Prisma.Decimal;
            reference: string;
            date: Date;
        }[];
        total: number;
        page: number;
        limit: number;
        pages: number;
    }>;
    getBalanceSummary(tenantId: string): Promise<{
        totalAssets: number;
        totalLiabilities: number;
        totalEquity: number;
        totalRevenue: number;
        totalExpenses: number;
        netIncome: number;
    }>;
    getAnalytics(tenantId: string, months?: number): Promise<{
        totalRevenue: number;
        totalExpense: number;
        netProfit: number;
        monthlyTrend: {
            month: string;
            revenue: number;
            expense: number;
            profit: number;
        }[];
        topExpenses: {
            name: string;
            value: number;
        }[];
    }>;
    getBalanceSheet(tenantId: string): Promise<{
        assets: {
            id: string;
            name: string;
            category: string;
            amount: number;
        }[];
        liabilities: {
            id: string;
            name: string;
            type: string;
            amount: number;
        }[];
        equity: {
            id: string;
            source: string;
            amount: number;
        }[];
        totals: {
            totalAssets: number;
            totalLiabilities: number;
            totalEquity: number;
        };
        balanced: boolean;
        equationDiff: number;
    }>;
    getExpenseDistribution(tenantId: string, months?: number): Promise<{
        totalExpense: number;
        distribution: {
            name: string;
            value: number;
            percent: number;
        }[];
    }>;
}
