import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException, NotFoundException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

const mockTenant = { id: 'tenant-1', name: 'Acme', slug: 'acme', isActive: true };
const mockUser = {
  id: 'user-1',
  email: 'admin@acme.com',
  password: '',
  role: 'ADMIN',
  tenantId: 'tenant-1',
  isActive: true,
};

describe('AuthService', () => {
  let service: AuthService;
  let prisma: jest.Mocked<PrismaService>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: {
            tenant: { findUnique: jest.fn() },
            user: { findFirst: jest.fn(), create: jest.fn() },
          },
        },
        {
          provide: JwtService,
          useValue: { sign: jest.fn().mockReturnValue('mock-token') },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    prisma = module.get(PrismaService);
    jwtService = module.get(JwtService);
    mockUser.password = await bcrypt.hash('password123', 10);
  });

  describe('login', () => {
    it('should return access token on valid credentials', async () => {
      (prisma.tenant.findUnique as jest.Mock).mockResolvedValue(mockTenant);
      (prisma.user.findFirst as jest.Mock).mockResolvedValue(mockUser);

      const result = await service.login({
        email: 'admin@acme.com',
        password: 'password123',
        tenantSlug: 'acme',
      });

      expect(result.accessToken).toBe('mock-token');
      expect(jwtService.sign).toHaveBeenCalledWith({
        sub: mockUser.id,
        email: mockUser.email,
        role: mockUser.role,
        tenantId: mockUser.tenantId,
      });
    });

    it('should throw NotFoundException if tenant not found', async () => {
      (prisma.tenant.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.login({ email: 'x@x.com', password: 'pass', tenantSlug: 'unknown' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw UnauthorizedException if user not found', async () => {
      (prisma.tenant.findUnique as jest.Mock).mockResolvedValue(mockTenant);
      (prisma.user.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(
        service.login({ email: 'nobody@acme.com', password: 'pass', tenantSlug: 'acme' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException on wrong password', async () => {
      (prisma.tenant.findUnique as jest.Mock).mockResolvedValue(mockTenant);
      (prisma.user.findFirst as jest.Mock).mockResolvedValue(mockUser);

      await expect(
        service.login({ email: 'admin@acme.com', password: 'wrongpass', tenantSlug: 'acme' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should enforce tenant isolation — same email, different tenant fails', async () => {
      (prisma.tenant.findUnique as jest.Mock).mockResolvedValue({ ...mockTenant, id: 'tenant-2' });
      (prisma.user.findFirst as jest.Mock).mockResolvedValue(null); // user doesn't exist in tenant-2

      await expect(
        service.login({ email: 'admin@acme.com', password: 'password123', tenantSlug: 'other' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('register', () => {
    it('should create a new user and return token', async () => {
      (prisma.tenant.findUnique as jest.Mock).mockResolvedValue(mockTenant);
      (prisma.user.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.user.create as jest.Mock).mockResolvedValue({ ...mockUser, id: 'new-user' });

      const result = await service.register({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@acme.com',
        password: 'SecurePass123!',
        tenantSlug: 'acme',
      });

      expect(result.accessToken).toBeDefined();
    });

    it('should throw ConflictException on duplicate email in same tenant', async () => {
      (prisma.tenant.findUnique as jest.Mock).mockResolvedValue(mockTenant);
      (prisma.user.findFirst as jest.Mock).mockResolvedValue(mockUser);

      await expect(
        service.register({
          firstName: 'Jane',
          lastName: 'Doe',
          email: 'admin@acme.com',
          password: 'SecurePass123!',
          tenantSlug: 'acme',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });
});
