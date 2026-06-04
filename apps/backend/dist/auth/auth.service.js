"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = require("bcrypt");
const prisma_service_1 = require("../prisma/prisma.service");
let AuthService = class AuthService {
    constructor(prisma, jwt) {
        this.prisma = prisma;
        this.jwt = jwt;
    }
    async login(dto) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { slug: dto.tenantSlug },
        });
        if (!tenant || !tenant.isActive)
            throw new common_1.NotFoundException('Tenant not found');
        const user = await this.prisma.user.findFirst({
            where: { email: dto.email, tenantId: tenant.id, deletedAt: null },
        });
        if (!user)
            throw new common_1.UnauthorizedException('Invalid credentials');
        const valid = await bcrypt.compare(dto.password, user.password);
        if (!valid)
            throw new common_1.UnauthorizedException('Invalid credentials');
        return this.signToken(user.id, user.email, user.role, user.tenantId);
    }
    async register(dto) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { slug: dto.tenantSlug },
        });
        if (!tenant || !tenant.isActive)
            throw new common_1.NotFoundException('Tenant not found');
        const existing = await this.prisma.user.findFirst({
            where: { email: dto.email, tenantId: tenant.id, deletedAt: null },
        });
        if (existing)
            throw new common_1.ConflictException('Email already registered in this tenant');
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
    async getProfile(userId, tenantId) {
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
        if (!user)
            throw new common_1.UnauthorizedException();
        return user;
    }
    signToken(id, email, role, tenantId) {
        const payload = { sub: id, email, role, tenantId };
        const token = this.jwt.sign(payload);
        return { accessToken: token, tokenType: 'Bearer', expiresIn: process.env.JWT_EXPIRES_IN };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map