import { Test, TestingModule } from '@nestjs/testing';
import { LeaveService } from './leave.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('LeaveService', () => {
  let service: LeaveService;
  let prisma: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LeaveService,
        {
          provide: PrismaService,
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

    service = module.get(LeaveService);
    prisma = module.get(PrismaService);
  });

  it('should throw if employee not found', async () => {
    prisma.employee.findUnique.mockResolvedValue(null);
    await expect(service.createRequest('t1', { employeeId: 'e1' } as any)).rejects.toThrow(NotFoundException);
  });

  it('should throw if insufficient balance', async () => {
    prisma.employee.findUnique.mockResolvedValue({ id: 'e1', tenantId: 't1' });
    prisma.leaveType.findUnique.mockResolvedValue({ id: 'lt1', tenantId: 't1' });
    prisma.leaveBalance.findUnique.mockResolvedValue({ id: 'b1', balance: 1 });
    const dto = { employeeId: 'e1', leaveTypeId: 'lt1', startDate: new Date().toISOString(), endDate: new Date().toISOString(), days: 5 } as any;
    await expect(service.createRequest('t1', dto)).rejects.toThrow(BadRequestException);
  });
});
