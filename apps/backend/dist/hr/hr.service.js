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
exports.HrService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let HrService = class HrService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createDepartment(tenantId, dto) {
        return this.prisma.department.create({ data: { name: dto.name, tenantId } });
    }
    async getDepartments(tenantId) {
        return this.prisma.department.findMany({
            where: { tenantId, deletedAt: null },
            include: { _count: { select: { employees: true } } },
        });
    }
    async createEmployee(tenantId, dto) {
        const existing = await this.prisma.employee.findFirst({
            where: { employeeCode: dto.employeeCode, tenantId, deletedAt: null },
        });
        if (existing)
            throw new common_1.ConflictException('Employee code already exists');
        const dept = await this.prisma.department.findFirst({
            where: { id: dto.departmentId, tenantId },
        });
        if (!dept)
            throw new common_1.NotFoundException('Department not found');
        return this.prisma.employee.create({
            data: {
                ...dto,
                salary: new client_1.Prisma.Decimal(dto.salary),
                hireDate: new Date(dto.hireDate),
                tenantId,
            },
            include: { department: true },
        });
    }
    async getEmployees(tenantId, page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [data, total] = await Promise.all([
            this.prisma.employee.findMany({
                where: { tenantId, deletedAt: null },
                include: { department: { select: { id: true, name: true } } },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.employee.count({ where: { tenantId, deletedAt: null } }),
        ]);
        return { data, total, page, limit, pages: Math.ceil(total / limit) };
    }
    async getEmployee(id, tenantId) {
        const emp = await this.prisma.employee.findFirst({
            where: { id, tenantId, deletedAt: null },
            include: { department: true },
        });
        if (!emp)
            throw new common_1.NotFoundException('Employee not found');
        return emp;
    }
    async updateEmployee(id, tenantId, dto) {
        await this.getEmployee(id, tenantId);
        return this.prisma.employee.update({
            where: { id },
            data: {
                ...dto,
                ...(dto.salary !== undefined && { salary: new client_1.Prisma.Decimal(dto.salary) }),
                ...(dto.hireDate !== undefined && { hireDate: new Date(dto.hireDate) }),
            },
            include: { department: true },
        });
    }
    async deleteEmployee(id, tenantId) {
        await this.getEmployee(id, tenantId);
        return this.prisma.employee.update({
            where: { id },
            data: { deletedAt: new Date(), isActive: false },
        });
    }
    async checkIn(tenantId, dto) {
        const employee = await this.prisma.employee.findFirst({
            where: { id: dto.employeeId, tenantId, deletedAt: null },
        });
        if (!employee)
            throw new common_1.NotFoundException('Employee not found');
        const date = new Date(dto.checkIn);
        const dateOnly = new Date(date.toISOString().split('T')[0]);
        const existing = await this.prisma.attendance.findFirst({
            where: { employeeId: dto.employeeId, tenantId, date: dateOnly },
        });
        if (existing)
            throw new common_1.ConflictException('Already checked in today');
        return this.prisma.attendance.create({
            data: {
                employeeId: dto.employeeId,
                tenantId,
                checkIn: date,
                date: dateOnly,
            },
        });
    }
    async checkOut(attendanceId, tenantId, dto) {
        const record = await this.prisma.attendance.findFirst({
            where: { id: attendanceId, tenantId },
        });
        if (!record)
            throw new common_1.NotFoundException('Attendance record not found');
        if (record.checkOut)
            throw new common_1.BadRequestException('Already checked out');
        return this.prisma.attendance.update({
            where: { id: attendanceId },
            data: { checkOut: new Date(dto.checkOut) },
        });
    }
    async getAttendance(tenantId, employeeId, page = 1, limit = 50) {
        const skip = (page - 1) * limit;
        const where = { tenantId };
        if (employeeId)
            where.employeeId = employeeId;
        const [data, total] = await Promise.all([
            this.prisma.attendance.findMany({
                where,
                include: { employee: { select: { id: true, firstName: true, lastName: true } } },
                orderBy: { date: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.attendance.count({ where }),
        ]);
        return { data, total, page, limit, pages: Math.ceil(total / limit) };
    }
    async calculatePayroll(tenantId, month, year) {
        const employees = await this.prisma.employee.findMany({
            where: { tenantId, deletedAt: null, isActive: true },
            include: {
                attendances: {
                    where: {
                        date: {
                            gte: new Date(year, month - 1, 1),
                            lt: new Date(year, month, 1),
                        },
                        checkOut: { not: null },
                    },
                },
            },
        });
        const workingDaysInMonth = 22;
        return employees.map((emp) => {
            const daysWorked = emp.attendances.length;
            const dailyRate = Number(emp.salary) / workingDaysInMonth;
            const grossPay = dailyRate * daysWorked;
            const taxRate = grossPay > 5000 ? 0.2 : 0.1;
            const tax = grossPay * taxRate;
            const netPay = grossPay - tax;
            return {
                employeeId: emp.id,
                employeeCode: emp.employeeCode,
                name: `${emp.firstName} ${emp.lastName}`,
                monthlySalary: Number(emp.salary),
                daysWorked,
                grossPay: Math.round(grossPay * 100) / 100,
                tax: Math.round(tax * 100) / 100,
                netPay: Math.round(netPay * 100) / 100,
                month,
                year,
            };
        });
    }
};
exports.HrService = HrService;
exports.HrService = HrService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], HrService);
//# sourceMappingURL=hr.service.js.map