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
exports.LeaveService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const approve_leave_dto_1 = require("./dto/approve-leave.dto");
let LeaveService = class LeaveService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getLeaveTypes(tenantId) {
        return this.prisma.leaveType.findMany({ where: { tenantId }, orderBy: { name: 'asc' } });
    }
    async getBalances(tenantId, employeeId) {
        const where = { tenantId };
        if (employeeId)
            where.employeeId = employeeId;
        return this.prisma.leaveBalance.findMany({ where, include: { leaveType: true } });
    }
    async listRequests(tenantId, employeeId) {
        const where = { tenantId };
        if (employeeId)
            where.employeeId = employeeId;
        return this.prisma.leaveRequest.findMany({
            where,
            include: {
                employee: true,
                leaveType: true,
                approver: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async createRequest(tenantId, dto) {
        const emp = await this.prisma.employee.findUnique({ where: { id: dto.employeeId } });
        if (!emp || emp.tenantId !== tenantId)
            throw new common_1.NotFoundException('Employee not found');
        const lt = await this.prisma.leaveType.findUnique({ where: { id: dto.leaveTypeId } });
        if (!lt || lt.tenantId !== tenantId)
            throw new common_1.NotFoundException('Leave type not found');
        const bal = await this.prisma.leaveBalance.findUnique({ where: { employeeId_leaveTypeId_tenantId: { employeeId: dto.employeeId, leaveTypeId: dto.leaveTypeId, tenantId } } });
        if (!bal)
            throw new common_1.BadRequestException('Leave balance not initialized');
        if (dto.days > bal.balance)
            throw new common_1.BadRequestException('Insufficient leave balance');
        const lr = await this.prisma.leaveRequest.create({ data: { ...dto, tenantId } });
        return lr;
    }
    async approveRequest(tenantId, id, dto) {
        const lr = await this.prisma.leaveRequest.findUnique({ where: { id } });
        if (!lr || lr.tenantId !== tenantId)
            throw new common_1.NotFoundException('Leave request not found');
        if (lr.status !== 'PENDING')
            throw new common_1.BadRequestException('Only pending requests can be acted on');
        if (dto.action === approve_leave_dto_1.ApproveAction.APPROVE) {
            return this.prisma.$transaction(async (tx) => {
                const bal = await tx.leaveBalance.findUnique({ where: { employeeId_leaveTypeId_tenantId: { employeeId: lr.employeeId, leaveTypeId: lr.leaveTypeId, tenantId } } });
                if (!bal || bal.balance < lr.days)
                    throw new common_1.BadRequestException('Insufficient balance to approve');
                await tx.leaveBalance.update({ where: { id: bal.id }, data: { balance: bal.balance - lr.days } });
                return tx.leaveRequest.update({ where: { id }, data: { status: 'APPROVED', approverId: dto.approverId || undefined, approvedAt: new Date() } });
            });
        }
        return this.prisma.leaveRequest.update({ where: { id }, data: { status: 'REJECTED', approverId: dto.approverId || undefined, approvedAt: new Date() } });
    }
    async getRequest(tenantId, id) {
        const lr = await this.prisma.leaveRequest.findUnique({
            where: { id },
            include: {
                employee: true,
                leaveType: true,
                approver: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
            },
        });
        if (!lr || lr.tenantId !== tenantId)
            throw new common_1.NotFoundException('Leave request not found');
        return lr;
    }
};
exports.LeaveService = LeaveService;
exports.LeaveService = LeaveService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LeaveService);
//# sourceMappingURL=leave.service.js.map