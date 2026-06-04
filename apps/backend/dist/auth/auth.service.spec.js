"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const jwt_1 = require("@nestjs/jwt");
const common_1 = require("@nestjs/common");
const bcrypt = require("bcrypt");
const auth_service_1 = require("./auth.service");
const prisma_service_1 = require("../prisma/prisma.service");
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
    let service;
    let prisma;
    let jwtService;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                auth_service_1.AuthService,
                {
                    provide: prisma_service_1.PrismaService,
                    useValue: {
                        tenant: { findUnique: jest.fn() },
                        user: { findFirst: jest.fn(), create: jest.fn() },
                    },
                },
                {
                    provide: jwt_1.JwtService,
                    useValue: { sign: jest.fn().mockReturnValue('mock-token') },
                },
            ],
        }).compile();
        service = module.get(auth_service_1.AuthService);
        prisma = module.get(prisma_service_1.PrismaService);
        jwtService = module.get(jwt_1.JwtService);
        mockUser.password = await bcrypt.hash('password123', 10);
    });
    describe('login', () => {
        it('should return access token on valid credentials', async () => {
            prisma.tenant.findUnique.mockResolvedValue(mockTenant);
            prisma.user.findFirst.mockResolvedValue(mockUser);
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
            prisma.tenant.findUnique.mockResolvedValue(null);
            await expect(service.login({ email: 'x@x.com', password: 'pass', tenantSlug: 'unknown' })).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw UnauthorizedException if user not found', async () => {
            prisma.tenant.findUnique.mockResolvedValue(mockTenant);
            prisma.user.findFirst.mockResolvedValue(null);
            await expect(service.login({ email: 'nobody@acme.com', password: 'pass', tenantSlug: 'acme' })).rejects.toThrow(common_1.UnauthorizedException);
        });
        it('should throw UnauthorizedException on wrong password', async () => {
            prisma.tenant.findUnique.mockResolvedValue(mockTenant);
            prisma.user.findFirst.mockResolvedValue(mockUser);
            await expect(service.login({ email: 'admin@acme.com', password: 'wrongpass', tenantSlug: 'acme' })).rejects.toThrow(common_1.UnauthorizedException);
        });
        it('should enforce tenant isolation — same email, different tenant fails', async () => {
            prisma.tenant.findUnique.mockResolvedValue({ ...mockTenant, id: 'tenant-2' });
            prisma.user.findFirst.mockResolvedValue(null);
            await expect(service.login({ email: 'admin@acme.com', password: 'password123', tenantSlug: 'other' })).rejects.toThrow(common_1.UnauthorizedException);
        });
    });
    describe('register', () => {
        it('should create a new user and return token', async () => {
            prisma.tenant.findUnique.mockResolvedValue(mockTenant);
            prisma.user.findFirst.mockResolvedValue(null);
            prisma.user.create.mockResolvedValue({ ...mockUser, id: 'new-user' });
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
            prisma.tenant.findUnique.mockResolvedValue(mockTenant);
            prisma.user.findFirst.mockResolvedValue(mockUser);
            await expect(service.register({
                firstName: 'Jane',
                lastName: 'Doe',
                email: 'admin@acme.com',
                password: 'SecurePass123!',
                tenantSlug: 'acme',
            })).rejects.toThrow(common_1.ConflictException);
        });
    });
});
//# sourceMappingURL=auth.service.spec.js.map