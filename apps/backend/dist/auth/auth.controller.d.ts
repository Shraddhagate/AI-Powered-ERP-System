import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthUser } from '../common/decorators/user.decorator';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(dto: LoginDto): Promise<{
        accessToken: string;
        tokenType: string;
        expiresIn: string | undefined;
    }>;
    register(dto: RegisterDto): Promise<{
        accessToken: string;
        tokenType: string;
        expiresIn: string | undefined;
    }>;
    getProfile(user: AuthUser): Promise<{
        email: string;
        firstName: string;
        lastName: string;
        role: import(".prisma/client").$Enums.Role;
        id: string;
        createdAt: Date;
        tenantId: string;
    }>;
}
