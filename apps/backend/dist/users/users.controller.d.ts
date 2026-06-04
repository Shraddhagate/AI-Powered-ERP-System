import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthUser } from '../common/decorators/user.decorator';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    getUsers(tenantId: string): Promise<{
        email: string;
        firstName: string;
        lastName: string;
        role: import(".prisma/client").$Enums.Role;
        id: string;
        isActive: boolean;
        createdAt: Date;
    }[]>;
    updateUser(id: string, tenantId: string, requester: AuthUser, dto: UpdateUserDto): Promise<{
        email: string;
        firstName: string;
        lastName: string;
        role: import(".prisma/client").$Enums.Role;
        id: string;
        isActive: boolean;
        createdAt: Date;
    }>;
}
