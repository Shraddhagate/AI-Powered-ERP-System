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
exports.InventoryService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let InventoryService = class InventoryService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createSupplier(tenantId, dto) {
        return this.prisma.supplier.create({ data: { ...dto, tenantId } });
    }
    async getSuppliers(tenantId) {
        return this.prisma.supplier.findMany({
            where: { tenantId, deletedAt: null },
            include: { _count: { select: { products: true } } },
        });
    }
    async createProduct(tenantId, dto) {
        const existing = await this.prisma.product.findFirst({
            where: { sku: dto.sku, tenantId, deletedAt: null },
        });
        if (existing)
            throw new common_1.ConflictException('SKU already exists');
        const { initialQty, ...productData } = dto;
        return this.prisma.$transaction(async (tx) => {
            const product = await tx.product.create({
                data: {
                    ...productData,
                    price: new client_1.Prisma.Decimal(dto.price),
                    cost: new client_1.Prisma.Decimal(dto.cost),
                    tenantId,
                },
            });
            await tx.inventory.create({
                data: { productId: product.id, quantity: initialQty, tenantId },
            });
            if (initialQty > 0) {
                await tx.stockMovement.create({
                    data: {
                        productId: product.id,
                        quantity: initialQty,
                        type: 'IN',
                        reason: 'Initial Stock',
                        tenantId,
                    },
                });
            }
            return tx.product.findUnique({
                where: { id: product.id },
                include: { inventory: true, supplier: true },
            });
        });
    }
    async getProducts(tenantId, page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [data, total] = await Promise.all([
            this.prisma.product.findMany({
                where: { tenantId, deletedAt: null, isActive: true },
                include: { inventory: true, supplier: { select: { id: true, name: true } } },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.product.count({ where: { tenantId, deletedAt: null, isActive: true } }),
        ]);
        return { data, total, page, limit, pages: Math.ceil(total / limit) };
    }
    async getProduct(id, tenantId) {
        const product = await this.prisma.product.findFirst({
            where: { id, tenantId, deletedAt: null },
            include: { inventory: true, supplier: true },
        });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        return product;
    }
    async updateProduct(id, tenantId, dto) {
        await this.getProduct(id, tenantId);
        return this.prisma.product.update({
            where: { id },
            data: {
                ...dto,
                ...(dto.price !== undefined && { price: new client_1.Prisma.Decimal(dto.price) }),
                ...(dto.cost !== undefined && { cost: new client_1.Prisma.Decimal(dto.cost) }),
            },
            include: { inventory: true, supplier: { select: { id: true, name: true } } },
        });
    }
    async updateStock(id, tenantId, dto) {
        const inventory = await this.prisma.inventory.findFirst({
            where: { productId: id, tenantId },
            include: { product: true },
        });
        if (!inventory)
            throw new common_1.NotFoundException('Inventory record not found');
        let newQty;
        let diff = 0;
        let type = 'ADJUSTMENT';
        if (dto.operation === 'SET') {
            newQty = dto.quantity;
            diff = newQty - inventory.quantity;
            type = diff >= 0 ? 'IN' : 'OUT';
            diff = Math.abs(diff);
        }
        else if (dto.operation === 'ADD') {
            newQty = inventory.quantity + dto.quantity;
            diff = dto.quantity;
            type = 'IN';
        }
        else {
            newQty = inventory.quantity - dto.quantity;
            if (newQty < 0)
                throw new common_1.BadRequestException('Insufficient stock');
            diff = dto.quantity;
            type = 'OUT';
        }
        const updated = await this.prisma.$transaction(async (tx) => {
            const inv = await tx.inventory.update({
                where: { id: inventory.id },
                data: { quantity: newQty },
                include: { product: true },
            });
            if (diff > 0 || dto.operation === 'SET') {
                await tx.stockMovement.create({
                    data: {
                        productId: id,
                        quantity: diff,
                        type,
                        reason: dto.reason || 'Manual Adjustment',
                        reference: dto.reference || null,
                        tenantId,
                    },
                });
            }
            return inv;
        });
        const reorderAlert = newQty <= updated.product.reorderPoint
            ? { alert: true, message: `Low stock alert: ${updated.product.name} (${newQty} remaining, reorder at ${updated.product.reorderPoint})` }
            : { alert: false };
        return { ...updated, ...reorderAlert };
    }
    async getLowStockProducts(tenantId) {
        const inventories = await this.prisma.inventory.findMany({
            where: { tenantId },
            include: { product: true },
        });
        return inventories
            .filter((inv) => inv.quantity <= inv.product.reorderPoint)
            .map((inv) => ({
            productId: inv.productId,
            sku: inv.product.sku,
            name: inv.product.name,
            currentQty: inv.quantity,
            reorderPoint: inv.product.reorderPoint,
            deficit: inv.product.reorderPoint - inv.quantity,
        }));
    }
    async updateSupplier(id, tenantId, dto) {
        const supplier = await this.prisma.supplier.findFirst({
            where: { id, tenantId, deletedAt: null },
        });
        if (!supplier)
            throw new common_1.NotFoundException('Supplier not found');
        return this.prisma.supplier.update({
            where: { id },
            data: dto,
        });
    }
    async deleteSupplier(id, tenantId) {
        const supplier = await this.prisma.supplier.findFirst({
            where: { id, tenantId, deletedAt: null },
        });
        if (!supplier)
            throw new common_1.NotFoundException('Supplier not found');
        return this.prisma.$transaction(async (tx) => {
            await tx.product.updateMany({
                where: { supplierId: id, tenantId },
                data: { supplierId: null },
            });
            return tx.supplier.update({
                where: { id },
                data: { deletedAt: new Date() },
            });
        });
    }
    async getStockMovements(tenantId, page = 1, limit = 20, productId) {
        const skip = (page - 1) * limit;
        const whereClause = { tenantId };
        if (productId) {
            whereClause.productId = productId;
        }
        const [data, total] = await Promise.all([
            this.prisma.stockMovement.findMany({
                where: whereClause,
                include: { product: { select: { id: true, name: true, sku: true } } },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.stockMovement.count({ where: whereClause }),
        ]);
        return { data, total, page, limit, pages: Math.ceil(total / limit) };
    }
    async getInventoryAnalytics(tenantId) {
        const [products, totalSuppliers, recentMovements, rawMovements] = await Promise.all([
            this.prisma.product.findMany({
                where: { tenantId, deletedAt: null, isActive: true },
                include: { inventory: true },
            }),
            this.prisma.supplier.count({
                where: { tenantId, deletedAt: null },
            }),
            this.prisma.stockMovement.findMany({
                where: { tenantId },
                include: { product: { select: { name: true, sku: true } } },
                orderBy: { createdAt: 'desc' },
                take: 10,
            }),
            this.prisma.stockMovement.findMany({
                where: {
                    tenantId,
                    createdAt: {
                        gte: new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000),
                    },
                },
                orderBy: { createdAt: 'asc' },
            }),
        ]);
        const lowStockCount = products.filter((p) => p.inventory && p.inventory.quantity <= p.reorderPoint).length;
        let totalValue = 0;
        let totalItems = 0;
        for (const p of products) {
            if (p.inventory) {
                totalValue += Number(p.inventory.quantity) * Number(p.cost);
                totalItems += p.inventory.quantity;
            }
        }
        const monthlyData = new Map();
        const now = new Date();
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            const label = d.toLocaleString('default', { month: 'short' });
            monthlyData.set(key, { month: label, inVolume: 0, outVolume: 0 });
        }
        for (const m of rawMovements) {
            const date = new Date(m.createdAt);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            if (monthlyData.has(key)) {
                const current = monthlyData.get(key);
                if (m.type === 'IN') {
                    current.inVolume += m.quantity;
                }
                else if (m.type === 'OUT') {
                    current.outVolume += m.quantity;
                }
                monthlyData.set(key, current);
            }
        }
        const movementTrends = Array.from(monthlyData.values());
        return {
            metrics: {
                totalValue,
                totalSkus: products.length,
                lowStockCount,
                totalSuppliers,
                totalItems,
            },
            movementTrends,
            recentMovements,
        };
    }
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InventoryService);
//# sourceMappingURL=inventory.service.js.map