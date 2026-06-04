"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const inventory_service_1 = require("./inventory.service");
const prisma_service_1 = require("../prisma/prisma.service");
const mockProduct = {
    id: 'prod-1',
    sku: 'PROD-001',
    name: 'Wireless Mouse',
    price: 49.99,
    cost: 20.0,
    reorderPoint: 10,
    tenantId: 'tenant-1',
    deletedAt: null,
    isActive: true,
};
const mockInventory = {
    id: 'inv-1',
    productId: 'prod-1',
    quantity: 50,
    reservedQty: 0,
    tenantId: 'tenant-1',
    product: mockProduct,
};
describe('InventoryService', () => {
    let service;
    let prisma;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                inventory_service_1.InventoryService,
                {
                    provide: prisma_service_1.PrismaService,
                    useValue: {
                        product: {
                            create: jest.fn(),
                            findMany: jest.fn(),
                            findFirst: jest.fn(),
                            findUnique: jest.fn(),
                            count: jest.fn(),
                        },
                        inventory: {
                            create: jest.fn(),
                            findMany: jest.fn(),
                            findFirst: jest.fn(),
                            update: jest.fn(),
                            count: jest.fn(),
                        },
                        supplier: { create: jest.fn(), findMany: jest.fn() },
                        $transaction: jest.fn(),
                    },
                },
            ],
        }).compile();
        service = module.get(inventory_service_1.InventoryService);
        prisma = module.get(prisma_service_1.PrismaService);
    });
    describe('updateStock', () => {
        it('should ADD stock correctly', async () => {
            prisma.inventory.findFirst.mockResolvedValue(mockInventory);
            prisma.inventory.update.mockResolvedValue({ ...mockInventory, quantity: 70 });
            const result = await service.updateStock('prod-1', 'tenant-1', {
                quantity: 20,
                operation: 'ADD',
            });
            expect(result.quantity).toBe(70);
        });
        it('should SUBTRACT stock correctly', async () => {
            prisma.inventory.findFirst.mockResolvedValue(mockInventory);
            prisma.inventory.update.mockResolvedValue({ ...mockInventory, quantity: 30 });
            const result = await service.updateStock('prod-1', 'tenant-1', {
                quantity: 20,
                operation: 'SUBTRACT',
            });
            expect(result.quantity).toBe(30);
        });
        it('should throw BadRequestException when subtracting below zero', async () => {
            prisma.inventory.findFirst.mockResolvedValue({ ...mockInventory, quantity: 5 });
            await expect(service.updateStock('prod-1', 'tenant-1', { quantity: 10, operation: 'SUBTRACT' })).rejects.toThrow(common_1.BadRequestException);
        });
        it('should SET stock to exact value', async () => {
            prisma.inventory.findFirst.mockResolvedValue(mockInventory);
            prisma.inventory.update.mockResolvedValue({ ...mockInventory, quantity: 100 });
            const result = await service.updateStock('prod-1', 'tenant-1', {
                quantity: 100,
                operation: 'SET',
            });
            expect(result.quantity).toBe(100);
        });
        it('should return reorder alert when stock drops to threshold', async () => {
            const lowInventory = { ...mockInventory, quantity: 15 };
            prisma.inventory.findFirst.mockResolvedValue(lowInventory);
            prisma.inventory.update.mockResolvedValue({
                ...lowInventory,
                quantity: 8,
                product: mockProduct,
            });
            const result = await service.updateStock('prod-1', 'tenant-1', {
                quantity: 7,
                operation: 'SUBTRACT',
            });
            expect(result.alert).toBe(true);
        });
    });
    describe('createProduct', () => {
        it('should throw ConflictException on duplicate SKU', async () => {
            prisma.product.findFirst.mockResolvedValue(mockProduct);
            await expect(service.createProduct('tenant-1', {
                sku: 'PROD-001',
                name: 'Test',
                price: 10,
                cost: 5,
                initialQty: 100,
            })).rejects.toThrow(common_1.ConflictException);
        });
        it('should create product with inventory record', async () => {
            prisma.product.findFirst.mockResolvedValue(null);
            prisma.$transaction.mockImplementation(async (fn) => {
                prisma.product.create.mockResolvedValue(mockProduct);
                prisma.inventory.create.mockResolvedValue(mockInventory);
                prisma.product.findUnique.mockResolvedValue({ ...mockProduct, inventory: mockInventory });
                return fn(prisma);
            });
            const result = await service.createProduct('tenant-1', {
                sku: 'PROD-NEW',
                name: 'New Product',
                price: 29.99,
                cost: 12.0,
                initialQty: 50,
            });
            expect(result).toBeDefined();
        });
    });
});
//# sourceMappingURL=inventory.service.spec.js.map