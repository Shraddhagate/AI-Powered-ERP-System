import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { HrService } from './hr.service';
import { CreateEmployeeDto, CreateDepartmentDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { CheckInDto, CheckOutDto } from './dto/attendance.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantId } from '../common/decorators/tenant.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('HR')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('hr')
export class HrController {
  constructor(private hrService: HrService) {}

  @Post('departments')
  @Roles(Role.ADMIN, Role.MANAGER)
  createDepartment(@TenantId() tenantId: string, @Body() dto: CreateDepartmentDto) {
    return this.hrService.createDepartment(tenantId, dto);
  }

  @Get('departments')
  getDepartments(@TenantId() tenantId: string) {
    return this.hrService.getDepartments(tenantId);
  }

  @Post('employees')
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Create employee' })
  createEmployee(@TenantId() tenantId: string, @Body() dto: CreateEmployeeDto) {
    return this.hrService.createEmployee(tenantId, dto);
  }

  @Get('employees')
  @ApiOperation({ summary: 'List employees' })
  getEmployees(
    @TenantId() tenantId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.hrService.getEmployees(tenantId, page, limit);
  }

  @Get('employees/:id')
  getEmployee(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.hrService.getEmployee(id, tenantId);
  }

  @Patch('employees/:id')
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Update employee details' })
  updateEmployee(
    @Param('id') id: string,
    @TenantId() tenantId: string,
    @Body() dto: UpdateEmployeeDto,
  ) {
    return this.hrService.updateEmployee(id, tenantId, dto);
  }

  @Delete('employees/:id')
  @Roles(Role.ADMIN)
  deleteEmployee(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.hrService.deleteEmployee(id, tenantId);
  }

  @Post('attendance/check-in')
  checkIn(@TenantId() tenantId: string, @Body() dto: CheckInDto) {
    return this.hrService.checkIn(tenantId, dto);
  }

  @Patch('attendance/:id/check-out')
  checkOut(
    @Param('id') id: string,
    @TenantId() tenantId: string,
    @Body() dto: CheckOutDto,
  ) {
    return this.hrService.checkOut(id, tenantId, dto);
  }

  @Get('attendance')
  @ApiOperation({ summary: 'List attendance records' })
  getAttendance(
    @TenantId() tenantId: string,
    @Query('employeeId') employeeId?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number,
  ) {
    return this.hrService.getAttendance(tenantId, employeeId, page, limit);
  }

  @Get('payroll')
  @ApiOperation({ summary: 'Calculate monthly payroll' })
  calculatePayroll(
    @TenantId() tenantId: string,
    @Query('month', ParseIntPipe) month: number,
    @Query('year', ParseIntPipe) year: number,
  ) {
    return this.hrService.calculatePayroll(tenantId, month, year);
  }
}
