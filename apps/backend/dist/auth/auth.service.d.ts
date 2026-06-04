import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
export declare class AuthService {
    private prisma;
    private jwt;
    constructor(prisma: PrismaService, jwt: JwtService);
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
    getProfile(userId: string, tenantId: string): Promise<{
        email: string;
        firstName: string;
        lastName: string;
        role: import(".prisma/client").$Enums.Role;
        id: string;
        createdAt: Date;
        tenantId: string;
    }>;
    private signToken;
}
