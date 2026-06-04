import { LeaveService } from './leave.service';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { ApproveLeaveDto } from './dto/approve-leave.dto';
export declare class LeaveController {
    private svc;
    constructor(svc: LeaveService);
    getTypes(tenantId: string): Promise<any>;
    getBalances(tenantId: string, employeeId?: string): Promise<any>;
    listRequests(tenantId: string, employeeId?: string): Promise<any>;
    getRequest(tenantId: string, id: string): Promise<any>;
    createRequest(tenantId: string, dto: CreateLeaveRequestDto): Promise<any>;
    approveRequest(tenantId: string, id: string, dto: ApproveLeaveDto): Promise<any>;
}
