import { Controller, Get, Patch, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { TenantId } from '../common/decorators/tenant.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'List all users in tenant' })
  getUsers(@TenantId() tenantId: string) {
    return this.usersService.getUsers(tenantId);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update user role or active status' })
  updateUser(
    @Param('id') id: string,
    @TenantId() tenantId: string,
    @CurrentUser() requester: AuthUser,
    @Body() dto: UpdateUserDto,
  ) {
    return this.usersService.updateUser(id, tenantId, requester.id, dto);
  }
}
