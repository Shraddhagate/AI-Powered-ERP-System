import { Controller, Get, Post, Body, Param, Patch, Query, UseGuards, Req } from '@nestjs/common';
import { LeaveService } from './leave.service';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { ApproveLeaveDto } from './dto/approve-leave.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantId } from '../common/decorators/tenant.decorator';

@Controller('hr/leave')
@UseGuards(JwtAuthGuard)
export class LeaveController {
  constructor(private svc: LeaveService) {}

  @Get('types')
  getTypes(@TenantId() tenantId: string) {
    return this.svc.getLeaveTypes(tenantId);
  }

  @Get('balances')
  getBalances(@TenantId() tenantId: string, @Query('employeeId') employeeId?: string) {
    return this.svc.getBalances(tenantId, employeeId);
  }

  @Get('requests')
  listRequests(@TenantId() tenantId: string, @Query('employeeId') employeeId?: string) {
    return this.svc.listRequests(tenantId, employeeId);
  }

  @Get('requests/:id')
  getRequest(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.svc.getRequest(tenantId, id);
  }

  @Post('requests')
  createRequest(@TenantId() tenantId: string, @Body() dto: CreateLeaveRequestDto) {
    return this.svc.createRequest(tenantId, dto);
  }

  @Patch('requests/:id/action')
  approveRequest(@TenantId() tenantId: string, @Param('id') id: string, @Body() dto: ApproveLeaveDto) {
    return this.svc.approveRequest(tenantId, id, dto);
  }
}
