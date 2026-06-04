"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const hr_service_1 = require("./hr.service");
const prisma_service_1 = require("../prisma/prisma.service");
const mockDept = { id: 'dept-1', name: 'Engineering', tenantId: 'tenant-1', deletedAt: null };
const mockEmployee = {
    id: 'emp-1',
    employeeCode: 'EMP-001',
    firstName: 'Alice',
    lastName: 'Smith',
    email: 'alice@acme.com',
    position: 'Engineer',
    salary: 75000,
    hireDate: new Date('2022-01-01'),
    departmentId: 'dept-1',
    tenantId: 'tenant-1',
    isActive: true,
    deletedAt: null,
    department: mockDept,
    attendances: [],
};
describe('HrService', () => {
    let service;
    let prisma;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                hr_service_1.HrService,
                {
                    provide: prisma_service_1.PrismaService,
                    useValue: {
                        department: { create: jest.fn(), findMany: jest.fn(), findFirst: jest.fn() },
                        employee: {
                            create: jest.fn(),
                            findMany: jest.fn(),
                            findFirst: jest.fn(),
                            count: jest.fn(),
                            update: jest.fn(),
                        },
                        attendance: { create: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
                    },
                },
            ],
        }).compile();
        service = module.get(hr_service_1.HrService);
        prisma = module.get(prisma_service_1.PrismaService);
    });
    describe('createEmployee', () => {
        const dto = {
            employeeCode: 'EMP-002',
            firstName: 'Bob',
            lastName: 'Jones',
            email: 'bob@acme.com',
            position: 'Designer',
            salary: 60000,
            hireDate: '2023-01-01',
            departmentId: 'dept-1',
        };
        it('should create employee successfully', async () => {
            prisma.employee.findFirst.mockResolvedValue(null);
            prisma.department.findFirst.mockResolvedValue(mockDept);
            prisma.employee.create.mockResolvedValue({ ...mockEmployee, ...dto, id: 'emp-2' });
            const result = await service.createEmployee('tenant-1', dto);
            expect(result.employeeCode).toBe('EMP-002');
        });
        it('should throw ConflictException on duplicate employee code', async () => {
            prisma.employee.findFirst.mockResolvedValue(mockEmployee);
            await expect(service.createEmployee('tenant-1', dto)).rejects.toThrow(common_1.ConflictException);
        });
        it('should throw NotFoundException for invalid department', async () => {
            prisma.employee.findFirst.mockResolvedValue(null);
            prisma.department.findFirst.mockResolvedValue(null);
            await expect(service.createEmployee('tenant-1', dto)).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('calculatePayroll', () => {
        it('should calculate gross and net pay correctly', async () => {
            const empWithAttendance = {
                ...mockEmployee,
                salary: { toString: () => '66000' },
                attendances: new Array(20).fill({ checkOut: new Date() }),
            };
            prisma.employee.findMany.mockResolvedValue([empWithAttendance]);
            const payroll = await service.calculatePayroll('tenant-1', 1, 2024);
            expect(payroll).toHaveLength(1);
            expect(payroll[0].daysWorked).toBe(20);
            expect(payroll[0].grossPay).toBeGreaterThan(0);
            expect(payroll[0].netPay).toBeLessThan(payroll[0].grossPay);
        });
        it('should apply 20% tax for gross pay over 5000', async () => {
            const highEarner = {
                ...mockEmployee,
                salary: { toString: () => '120000' },
                attendances: new Array(22).fill({ checkOut: new Date() }),
            };
            prisma.employee.findMany.mockResolvedValue([highEarner]);
            const payroll = await service.calculatePayroll('tenant-1', 1, 2024);
            expect(payroll[0].tax / payroll[0].grossPay).toBeCloseTo(0.2, 1);
        });
        it('should return zero pay for employees with no attendance', async () => {
            const noAttendance = {
                ...mockEmployee,
                salary: { toString: () => '60000' },
                attendances: [],
            };
            prisma.employee.findMany.mockResolvedValue([noAttendance]);
            const payroll = await service.calculatePayroll('tenant-1', 1, 2024);
            expect(payroll[0].grossPay).toBe(0);
            expect(payroll[0].netPay).toBe(0);
        });
    });
    describe('checkIn', () => {
        it('should create attendance when not existing', async () => {
            prisma.employee.findFirst.mockResolvedValue(mockEmployee);
            prisma.attendance.findFirst.mockResolvedValue(null);
            prisma.attendance.create.mockResolvedValue({ id: 'att-1', employeeId: 'emp-1', checkIn: new Date().toISOString(), date: new Date() });
            const dto = { employeeId: 'emp-1', checkIn: new Date().toISOString() };
            const rec = await service.checkIn('tenant-1', dto);
            expect(rec).toHaveProperty('id');
        });
        it('should throw ConflictException when already checked in today', async () => {
            prisma.employee.findFirst.mockResolvedValue(mockEmployee);
            prisma.attendance.findFirst.mockResolvedValue({ id: 'att-1' });
            const dto = { employeeId: 'emp-1', checkIn: new Date().toISOString() };
            await expect(service.checkIn('tenant-1', dto)).rejects.toThrow(common_1.ConflictException);
        });
    });
    describe('getEmployees (filtering)', () => {
        it('should return paginated employees', async () => {
            prisma.employee.findMany.mockResolvedValue([mockEmployee]);
            prisma.employee.count.mockResolvedValue(1);
            const res = await service.getEmployees('tenant-1', 1, 10);
            expect(res.data).toHaveLength(1);
            expect(res.total).toBe(1);
        });
    });
});
//# sourceMappingURL=hr.service.spec.js.map