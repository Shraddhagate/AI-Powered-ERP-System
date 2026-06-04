"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const leave_service_1 = require("./leave.service");
const prisma_service_1 = require("../prisma/prisma.service");
const common_1 = require("@nestjs/common");
describe('LeaveService', () => {
    let service;
    let prisma;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                leave_service_1.LeaveService,
                {
                    provide: prisma_service_1.PrismaService,
                    useValue: {
                        employee: { findUnique: jest.fn() },
                        leaveType: { findUnique: jest.fn() },
                        leaveBalance: { findUnique: jest.fn() },
                        leaveRequest: { create: jest.fn() },
                        $transaction: jest.fn(),
                    },
                },
            ],
        }).compile();
        service = module.get(leave_service_1.LeaveService);
        prisma = module.get(prisma_service_1.PrismaService);
    });
    it('should throw if employee not found', async () => {
        prisma.employee.findUnique.mockResolvedValue(null);
        await expect(service.createRequest('t1', { employeeId: 'e1' })).rejects.toThrow(common_1.NotFoundException);
    });
    it('should throw if insufficient balance', async () => {
        prisma.employee.findUnique.mockResolvedValue({ id: 'e1', tenantId: 't1' });
        prisma.leaveType.findUnique.mockResolvedValue({ id: 'lt1', tenantId: 't1' });
        prisma.leaveBalance.findUnique.mockResolvedValue({ id: 'b1', balance: 1 });
        const dto = { employeeId: 'e1', leaveTypeId: 'lt1', startDate: new Date().toISOString(), endDate: new Date().toISOString(), days: 5 };
        await expect(service.createRequest('t1', dto)).rejects.toThrow(common_1.BadRequestException);
    });
});
//# sourceMappingURL=leave.service.spec.js.map