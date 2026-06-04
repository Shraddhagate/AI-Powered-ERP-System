import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmployeeDto, CreateDepartmentDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { CheckInDto, CheckOutDto } from './dto/attendance.dto';
export declare class HrService {
    private prisma;
    constructor(prisma: PrismaService);
    createDepartment(tenantId: string, dto: CreateDepartmentDto): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
    }>;
    getDepartments(tenantId: string): Promise<({
        _count: {
            employees: number;
        };
    } & {
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
    })[]>;
    createEmployee(tenantId: string, dto: CreateEmployeeDto): Promise<{
        department: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
        };
    } & {
        email: string;
        firstName: string;
        lastName: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        salary: Prisma.Decimal;
        employeeCode: string;
        phone: string | null;
        position: string;
        hireDate: Date;
        departmentId: string;
    }>;
    getEmployees(tenantId: string, page?: number, limit?: number): Promise<{
        data: ({
            department: {
                name: string;
                id: string;
            };
        } & {
            email: string;
            firstName: string;
            lastName: string;
            id: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            salary: Prisma.Decimal;
            employeeCode: string;
            phone: string | null;
            position: string;
            hireDate: Date;
            departmentId: string;
        })[];
        total: number;
        page: number;
        limit: number;
        pages: number;
    }>;
    getEmployee(id: string, tenantId: string): Promise<{
        department: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
        };
    } & {
        email: string;
        firstName: string;
        lastName: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        salary: Prisma.Decimal;
        employeeCode: string;
        phone: string | null;
        position: string;
        hireDate: Date;
        departmentId: string;
    }>;
    updateEmployee(id: string, tenantId: string, dto: UpdateEmployeeDto): Promise<{
        department: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
        };
    } & {
        email: string;
        firstName: string;
        lastName: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        salary: Prisma.Decimal;
        employeeCode: string;
        phone: string | null;
        position: string;
        hireDate: Date;
        departmentId: string;
    }>;
    deleteEmployee(id: string, tenantId: string): Promise<{
        email: string;
        firstName: string;
        lastName: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        salary: Prisma.Decimal;
        employeeCode: string;
        phone: string | null;
        position: string;
        hireDate: Date;
        departmentId: string;
    }>;
    checkIn(tenantId: string, dto: CheckInDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        date: Date;
        employeeId: string;
        checkIn: Date;
        checkOut: Date | null;
    }>;
    checkOut(attendanceId: string, tenantId: string, dto: CheckOutDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        date: Date;
        employeeId: string;
        checkIn: Date;
        checkOut: Date | null;
    }>;
    getAttendance(tenantId: string, employeeId?: string, page?: number, limit?: number): Promise<{
        data: ({
            employee: {
                firstName: string;
                lastName: string;
                id: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            date: Date;
            employeeId: string;
            checkIn: Date;
            checkOut: Date | null;
        })[];
        total: number;
        page: number;
        limit: number;
        pages: number;
    }>;
    calculatePayroll(tenantId: string, month: number, year: number): Promise<{
        employeeId: string;
        employeeCode: string;
        name: string;
        monthlySalary: number;
        daysWorked: number;
        grossPay: number;
        tax: number;
        netPay: number;
        month: number;
        year: number;
    }[]>;
}
