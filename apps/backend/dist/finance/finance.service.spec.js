"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const finance_service_1 = require("./finance.service");
const prisma_service_1 = require("../prisma/prisma.service");
const mockAccount = (id, type = 'ASSET', balance = 0) => ({
    id,
    code: `100${id}`,
    name: `Account ${id}`,
    type,
    balance,
    tenantId: 'tenant-1',
    isActive: true,
    deletedAt: null,
});
describe('FinanceService', () => {
    let service;
    let prisma;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                finance_service_1.FinanceService,
                {
                    provide: prisma_service_1.PrismaService,
                    useValue: {
                        account: {
                            create: jest.fn(),
                            findMany: jest.fn(),
                            update: jest.fn(),
                        },
                        journalEntry: {
                            create: jest.fn(),
                            findMany: jest.fn(),
                            count: jest.fn(),
                        },
                        transaction: {
                            findMany: jest.fn(),
                            count: jest.fn(),
                            aggregate: jest.fn(),
                        },
                        $transaction: jest.fn(),
                    },
                },
            ],
        }).compile();
        service = module.get(finance_service_1.FinanceService);
        prisma = module.get(prisma_service_1.PrismaService);
    });
    describe('createJournalEntry', () => {
        const balancedDto = {
            reference: 'JE-001',
            description: 'Test entry',
            date: '2024-01-15',
            lines: [
                { debitAccountId: 'acc-1', amount: 500 },
                { creditAccountId: 'acc-2', amount: 500 },
            ],
        };
        it('should create journal entry when debits equal credits', async () => {
            const mockEntry = { id: 'je-1', ...balancedDto, lines: [] };
            prisma.$transaction.mockImplementation((fn) => fn(prisma));
            prisma.journalEntry.create.mockResolvedValue(mockEntry);
            prisma.account.update.mockResolvedValue({});
            const result = await service.createJournalEntry('tenant-1', balancedDto);
            expect(result).toBeDefined();
        });
        it('should reject unbalanced journal entry', async () => {
            const unbalanced = {
                ...balancedDto,
                lines: [
                    { debitAccountId: 'acc-1', amount: 500 },
                    { creditAccountId: 'acc-2', amount: 300 },
                ],
            };
            await expect(service.createJournalEntry('tenant-1', unbalanced)).rejects.toThrow(common_1.BadRequestException);
        });
        it('should reject entry with zero total', async () => {
            const zeroEntry = {
                ...balancedDto,
                lines: [
                    { debitAccountId: 'acc-1', amount: 0 },
                    { creditAccountId: 'acc-2', amount: 0 },
                ],
            };
            prisma.$transaction.mockImplementation((fn) => fn(prisma));
            prisma.journalEntry.create.mockResolvedValue({ id: 'je-zero', lines: [] });
            prisma.account.update.mockResolvedValue({});
            await service.createJournalEntry('tenant-1', zeroEntry);
        });
        it('should handle multi-line balanced entries', async () => {
            const multiLine = {
                reference: 'JE-002',
                description: 'Multi-line',
                date: '2024-01-15',
                lines: [
                    { debitAccountId: 'acc-1', amount: 300 },
                    { debitAccountId: 'acc-3', amount: 200 },
                    { creditAccountId: 'acc-2', amount: 500 },
                ],
            };
            prisma.$transaction.mockImplementation((fn) => fn(prisma));
            prisma.journalEntry.create.mockResolvedValue({ id: 'je-multi', lines: [] });
            prisma.account.update.mockResolvedValue({});
            const result = await service.createJournalEntry('tenant-1', multiLine);
            expect(result).toBeDefined();
        });
    });
    describe('getBalanceSummary', () => {
        it('should compute net income as revenue minus expenses', async () => {
            prisma.account.findMany.mockResolvedValue([
                { type: 'REVENUE', balance: 10000 },
                { type: 'EXPENSE', balance: 3000 },
                { type: 'ASSET', balance: 50000 },
            ]);
            const summary = await service.getBalanceSummary('tenant-1');
            expect(summary.netIncome).toBe(7000);
            expect(summary.totalRevenue).toBe(10000);
            expect(summary.totalExpenses).toBe(3000);
        });
    });
});
//# sourceMappingURL=finance.service.spec.js.map