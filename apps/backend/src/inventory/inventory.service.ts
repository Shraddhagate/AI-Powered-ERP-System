import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto, UpdateStockDto, CreateSupplierDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  // ── Suppliers ──────────────────────────────────────────────────────────────

  async createSupplier(tenantId: string, dto: CreateSupplierDto) {
    return this.prisma.supplier.create({ data: { ...dto, tenantId } });
  }

  async getSuppliers(tenantId: string) {
    return this.prisma.supplier.findMany({
      where: { tenantId, deletedAt: null },
      include: { _count: { select: { products: true } } },
    });
  }

  // ── Products ───────────────────────────────────────────────────────────────

  async createProduct(tenantId: string, dto: CreateProductDto) {
    const existing = await this.prisma.product.findFirst({
      where: { sku: dto.sku, tenantId, deletedAt: null },
    });
    if (existing) throw new ConflictException('SKU already exists');

    const { initialQty, ...productData } = dto;

    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          ...productData,
          price: new Prisma.Decimal(dto.price),
          cost: new Prisma.Decimal(dto.cost),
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

  async getProducts(tenantId: string, page = 1, limit = 20) {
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

  async getProduct(id: string, tenantId: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: { inventory: true, supplier: true },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async updateProduct(id: string, tenantId: string, dto: UpdateProductDto) {
    await this.getProduct(id, tenantId);
    return this.prisma.product.update({
      where: { id },
      data: {
        ...dto,
        ...(dto.price !== undefined && { price: new Prisma.Decimal(dto.price) }),
        ...(dto.cost !== undefined && { cost: new Prisma.Decimal(dto.cost) }),
      },
      include: { inventory: true, supplier: { select: { id: true, name: true } } },
    });
  }

  async updateStock(id: string, tenantId: string, dto: UpdateStockDto) {
    const inventory = await this.prisma.inventory.findFirst({
      where: { productId: id, tenantId },
      include: { product: true },
    });
    if (!inventory) throw new NotFoundException('Inventory record not found');

    let newQty: number;
    let diff = 0;
    let type: 'IN' | 'OUT' | 'ADJUSTMENT' = 'ADJUSTMENT';

    if (dto.operation === 'SET') {
      newQty = dto.quantity;
      diff = newQty - inventory.quantity;
      type = diff >= 0 ? 'IN' : 'OUT';
      diff = Math.abs(diff);
    } else if (dto.operation === 'ADD') {
      newQty = inventory.quantity + dto.quantity;
      diff = dto.quantity;
      type = 'IN';
    } else {
      newQty = inventory.quantity - dto.quantity;
      if (newQty < 0) throw new BadRequestException('Insufficient stock');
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

    const reorderAlert =
      newQty <= updated.product.reorderPoint
        ? { alert: true, message: `Low stock alert: ${updated.product.name} (${newQty} remaining, reorder at ${updated.product.reorderPoint})` }
        : { alert: false };

    return { ...updated, ...reorderAlert };
  }

  async getLowStockProducts(tenantId: string) {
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

  // ── Supplier Updates & Deletion ───────────────────────────────────────────

  async updateSupplier(id: string, tenantId: string, dto: any) {
    const supplier = await this.prisma.supplier.findFirst({
      where: { id, tenantId, deletedAt: null },
    });
    if (!supplier) throw new NotFoundException('Supplier not found');

    return this.prisma.supplier.update({
      where: { id },
      data: dto,
    });
  }

  async deleteSupplier(id: string, tenantId: string) {
    const supplier = await this.prisma.supplier.findFirst({
      where: { id, tenantId, deletedAt: null },
    });
    if (!supplier) throw new NotFoundException('Supplier not found');

    // Cascade delete products or soft delete
    return this.prisma.$transaction(async (tx) => {
      // Set supplierId of products to null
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

  // ── Stock Movements ────────────────────────────────────────────────────────

  async getStockMovements(tenantId: string, page = 1, limit = 20, productId?: string) {
    const skip = (page - 1) * limit;
    const whereClause: any = { tenantId };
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

  // ── Analytics ─────────────────────────────────────────────────────────────

  async getInventoryAnalytics(tenantId: string) {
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
            gte: new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000), // last 6 months
          },
        },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    // Precise low stock calculation using per-product reorder points
    const lowStockCount = products.filter(
      (p) => p.inventory && p.inventory.quantity <= p.reorderPoint
    ).length;

    // Calculate total inventory asset value (quantity * cost)
    let totalValue = 0;
    let totalItems = 0;
    for (const p of products) {
      if (p.inventory) {
        totalValue += Number(p.inventory.quantity) * Number(p.cost);
        totalItems += p.inventory.quantity;
      }
    }

    // Monthly Movement Trends (IN vs OUT volumes)
    const monthlyData = new Map<string, { month: string; inVolume: number; outVolume: number }>();
    
    // Initialize last 6 months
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
        const current = monthlyData.get(key)!;
        if (m.type === 'IN') {
          current.inVolume += m.quantity;
        } else if (m.type === 'OUT') {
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
}
