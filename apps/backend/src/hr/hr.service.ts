import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmployeeDto, CreateDepartmentDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { CheckInDto, CheckOutDto } from './dto/attendance.dto';

@Injectable()
export class HrService {
  constructor(private prisma: PrismaService) {}

  // ── Departments ────────────────────────────────────────────────────────────

  async createDepartment(tenantId: string, dto: CreateDepartmentDto) {
    return this.prisma.department.create({ data: { name: dto.name, tenantId } });
  }

  async getDepartments(tenantId: string) {
    return this.prisma.department.findMany({
      where: { tenantId, deletedAt: null },
      include: { _count: { select: { employees: true } } },
    });
  }

  // ── Employees ──────────────────────────────────────────────────────────────

  async createEmployee(tenantId: string, dto: CreateEmployeeDto) {
    const existing = await this.prisma.employee.findFirst({
      where: { employeeCode: dto.employeeCode, tenantId, deletedAt: null },
    });
    if (existing) throw new ConflictException('Employee code already exists');

    const dept = await this.prisma.department.findFirst({
      where: { id: dto.departmentId, tenantId },
    });
    if (!dept) throw new NotFoundException('Department not found');

    return this.prisma.employee.create({
      data: {
        ...dto,
        salary: new Prisma.Decimal(dto.salary),
        hireDate: new Date(dto.hireDate),
        tenantId,
      },
      include: { department: true },
    });
  }

  async getEmployees(tenantId: string, page = 1, limit = 20) {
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

  async getEmployee(id: string, tenantId: string) {
    const emp = await this.prisma.employee.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: { department: true },
    });
    if (!emp) throw new NotFoundException('Employee not found');
    return emp;
  }

  async updateEmployee(id: string, tenantId: string, dto: UpdateEmployeeDto) {
    await this.getEmployee(id, tenantId);
    return this.prisma.employee.update({
      where: { id },
      data: {
        ...dto,
        ...(dto.salary !== undefined && { salary: new Prisma.Decimal(dto.salary) }),
        ...(dto.hireDate !== undefined && { hireDate: new Date(dto.hireDate) }),
      },
      include: { department: true },
    });
  }

  async deleteEmployee(id: string, tenantId: string) {
    await this.getEmployee(id, tenantId);
    return this.prisma.employee.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
  }

  // ── Attendance ─────────────────────────────────────────────────────────────

  async checkIn(tenantId: string, dto: CheckInDto) {
    const employee = await this.prisma.employee.findFirst({
      where: { id: dto.employeeId, tenantId, deletedAt: null },
    });
    if (!employee) throw new NotFoundException('Employee not found');

    const date = new Date(dto.checkIn);
    const dateOnly = new Date(date.toISOString().split('T')[0]);

    const existing = await this.prisma.attendance.findFirst({
      where: { employeeId: dto.employeeId, tenantId, date: dateOnly },
    });
    if (existing) throw new ConflictException('Already checked in today');

    return this.prisma.attendance.create({
      data: {
        employeeId: dto.employeeId,
        tenantId,
        checkIn: date,
        date: dateOnly,
      },
    });
  }

  async checkOut(attendanceId: string, tenantId: string, dto: CheckOutDto) {
    const record = await this.prisma.attendance.findFirst({
      where: { id: attendanceId, tenantId },
    });
    if (!record) throw new NotFoundException('Attendance record not found');
    if (record.checkOut) throw new BadRequestException('Already checked out');

    return this.prisma.attendance.update({
      where: { id: attendanceId },
      data: { checkOut: new Date(dto.checkOut) },
    });
  }

  async getAttendance(tenantId: string, employeeId?: string, page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    const where: any = { tenantId };
    if (employeeId) where.employeeId = employeeId;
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

  // ── Payroll ────────────────────────────────────────────────────────────────

  async calculatePayroll(tenantId: string, month: number, year: number) {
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
}
