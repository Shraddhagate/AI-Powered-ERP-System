import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { slug: dto.tenantSlug },
    });
    if (!tenant || !tenant.isActive) throw new NotFoundException('Tenant not found');

    const user = await this.prisma.user.findFirst({
      where: { email: dto.email, tenantId: tenant.id, deletedAt: null },
    });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    return this.signToken(user.id, user.email, user.role, user.tenantId);
  }

  async register(dto: RegisterDto) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { slug: dto.tenantSlug },
    });
    if (!tenant || !tenant.isActive) throw new NotFoundException('Tenant not found');

    const existing = await this.prisma.user.findFirst({
      where: { email: dto.email, tenantId: tenant.id, deletedAt: null },
    });
    if (existing) throw new ConflictException('Email already registered in this tenant');

    const hash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        password: hash,
        role: dto.role,
        tenantId: tenant.id,
      },
    });

    return this.signToken(user.id, user.email, user.role, user.tenantId);
  }

  async getProfile(userId: string, tenantId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, tenantId, deletedAt: null },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        tenantId: true,
        createdAt: true,
      },
    });
    if (!user) throw new UnauthorizedException();
    return user;
  }

  private signToken(id: string, email: string, role: string, tenantId: string) {
    const payload = { sub: id, email, role, tenantId };
    const token = this.jwt.sign(payload);
    return { accessToken: token, tokenType: 'Bearer', expiresIn: process.env.JWT_EXPIRES_IN };
  }
}
