import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { ApproveLeaveDto, ApproveAction } from './dto/approve-leave.dto';

@Injectable()
export class LeaveService {
  constructor(private prisma: PrismaService) {}

  async getLeaveTypes(tenantId: string) {
    return (this.prisma as any).leaveType.findMany({ where: { tenantId }, orderBy: { name: 'asc' } });
  }

  async getBalances(tenantId: string, employeeId?: string) {
    const where: any = { tenantId };
    if (employeeId) where.employeeId = employeeId;
    return (this.prisma as any).leaveBalance.findMany({ where, include: { leaveType: true } });
  }

  async listRequests(tenantId: string, employeeId?: string) {
    const where: any = { tenantId };
    if (employeeId) where.employeeId = employeeId;
    return (this.prisma as any).leaveRequest.findMany({
      where,
      include: {
        employee: true,
        leaveType: true,
        approver: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createRequest(tenantId: string, dto: CreateLeaveRequestDto) {
    // check employee exists
    const emp = await this.prisma.employee.findUnique({ where: { id: dto.employeeId } });
    if (!emp || emp.tenantId !== tenantId) throw new NotFoundException('Employee not found');

    // check leave type
    const lt = await (this.prisma as any).leaveType.findUnique({ where: { id: dto.leaveTypeId } });
    if (!lt || lt.tenantId !== tenantId) throw new NotFoundException('Leave type not found');

    // check balance
    const bal = await (this.prisma as any).leaveBalance.findUnique({ where: { employeeId_leaveTypeId_tenantId: { employeeId: dto.employeeId, leaveTypeId: dto.leaveTypeId, tenantId } } });
    if (!bal) throw new BadRequestException('Leave balance not initialized');
    if (dto.days > bal.balance) throw new BadRequestException('Insufficient leave balance');

    const lr = await (this.prisma as any).leaveRequest.create({ data: { ...dto as any, tenantId } });
    return lr;
  }

  async approveRequest(tenantId: string, id: string, dto: ApproveLeaveDto) {
    const lr = await (this.prisma as any).leaveRequest.findUnique({ where: { id } });
    if (!lr || lr.tenantId !== tenantId) throw new NotFoundException('Leave request not found');
    if (lr.status !== 'PENDING') throw new BadRequestException('Only pending requests can be acted on');

    if (dto.action === ApproveAction.APPROVE) {
      // deduct balance and mark approved
      return this.prisma.$transaction(async (tx) => {
        const bal = await (tx as any).leaveBalance.findUnique({ where: { employeeId_leaveTypeId_tenantId: { employeeId: lr.employeeId, leaveTypeId: lr.leaveTypeId, tenantId } } });
        if (!bal || bal.balance < lr.days) throw new BadRequestException('Insufficient balance to approve');
        await (tx as any).leaveBalance.update({ where: { id: bal.id }, data: { balance: bal.balance - lr.days } });
        return (tx as any).leaveRequest.update({ where: { id }, data: { status: 'APPROVED', approverId: dto.approverId || undefined, approvedAt: new Date() } });
      });
    }

    // reject
    return (this.prisma as any).leaveRequest.update({ where: { id }, data: { status: 'REJECTED', approverId: dto.approverId || undefined, approvedAt: new Date() } });
  }

  async getRequest(tenantId: string, id: string) {
    const lr = await (this.prisma as any).leaveRequest.findUnique({
      where: { id },
      include: {
        employee: true,
        leaveType: true,
        approver: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
      },
    });
    if (!lr || lr.tenantId !== tenantId) throw new NotFoundException('Leave request not found');
    return lr;
  }
}
