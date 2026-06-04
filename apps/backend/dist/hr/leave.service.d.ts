import { PrismaService } from '../prisma/prisma.service';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { ApproveLeaveDto } from './dto/approve-leave.dto';
export declare class LeaveService {
    private prisma;
    constructor(prisma: PrismaService);
    getLeaveTypes(tenantId: string): Promise<any>;
    getBalances(tenantId: string, employeeId?: string): Promise<any>;
    listRequests(tenantId: string, employeeId?: string): Promise<any>;
    createRequest(tenantId: string, dto: CreateLeaveRequestDto): Promise<any>;
    approveRequest(tenantId: string, id: string, dto: ApproveLeaveDto): Promise<any>;
    getRequest(tenantId: string, id: string): Promise<any>;
}
