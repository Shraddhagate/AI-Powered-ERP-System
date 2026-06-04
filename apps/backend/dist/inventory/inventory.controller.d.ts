import { InventoryService } from './inventory.service';
import { CreateProductDto, UpdateStockDto, CreateSupplierDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
export declare class InventoryController {
    private inventoryService;
    constructor(inventoryService: InventoryService);
    createSupplier(tenantId: string, dto: CreateSupplierDto): Promise<{
        name: string;
        email: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        phone: string | null;
        address: string | null;
    }>;
    getSuppliers(tenantId: string): Promise<({
        _count: {
            products: number;
        };
    } & {
        name: string;
        email: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        phone: string | null;
        address: string | null;
    })[]>;
    createProduct(tenantId: string, dto: CreateProductDto): Promise<({
        supplier: {
            name: string;
            email: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            phone: string | null;
            address: string | null;
        } | null;
        inventory: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            quantity: number;
            productId: string;
            reservedQty: number;
        } | null;
    } & {
        name: string;
        description: string | null;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        sku: string;
        price: import("@prisma/client/runtime/library").Decimal;
        cost: import("@prisma/client/runtime/library").Decimal;
        reorderPoint: number;
        category: string | null;
        supplierId: string | null;
    }) | null>;
    getProducts(tenantId: string, page: number, limit: number): Promise<{
        data: ({
            supplier: {
                name: string;
                id: string;
            } | null;
            inventory: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                tenantId: string;
                quantity: number;
                productId: string;
                reservedQty: number;
            } | null;
        } & {
            name: string;
            description: string | null;
            id: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            sku: string;
            price: import("@prisma/client/runtime/library").Decimal;
            cost: import("@prisma/client/runtime/library").Decimal;
            reorderPoint: number;
            category: string | null;
            supplierId: string | null;
        })[];
        total: number;
        page: number;
        limit: number;
        pages: number;
    }>;
    getLowStock(tenantId: string): Promise<{
        productId: string;
        sku: string;
        name: string;
        currentQty: number;
        reorderPoint: number;
        deficit: number;
    }[]>;
    getProduct(id: string, tenantId: string): Promise<{
        supplier: {
            name: string;
            email: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            phone: string | null;
            address: string | null;
        } | null;
        inventory: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            quantity: number;
            productId: string;
            reservedQty: number;
        } | null;
    } & {
        name: string;
        description: string | null;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        sku: string;
        price: import("@prisma/client/runtime/library").Decimal;
        cost: import("@prisma/client/runtime/library").Decimal;
        reorderPoint: number;
        category: string | null;
        supplierId: string | null;
    }>;
    updateProduct(id: string, tenantId: string, dto: UpdateProductDto): Promise<{
        supplier: {
            name: string;
            id: string;
        } | null;
        inventory: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            quantity: number;
            productId: string;
            reservedQty: number;
        } | null;
    } & {
        name: string;
        description: string | null;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        sku: string;
        price: import("@prisma/client/runtime/library").Decimal;
        cost: import("@prisma/client/runtime/library").Decimal;
        reorderPoint: number;
        category: string | null;
        supplierId: string | null;
    }>;
    updateStock(id: string, tenantId: string, dto: UpdateStockDto): Promise<{
        alert: boolean;
        message: string;
        product: {
            name: string;
            description: string | null;
            id: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            sku: string;
            price: import("@prisma/client/runtime/library").Decimal;
            cost: import("@prisma/client/runtime/library").Decimal;
            reorderPoint: number;
            category: string | null;
            supplierId: string | null;
        };
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        quantity: number;
        productId: string;
        reservedQty: number;
    } | {
        alert: boolean;
        message?: undefined;
        product: {
            name: string;
            description: string | null;
            id: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            sku: string;
            price: import("@prisma/client/runtime/library").Decimal;
            cost: import("@prisma/client/runtime/library").Decimal;
            reorderPoint: number;
            category: string | null;
            supplierId: string | null;
        };
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        quantity: number;
        productId: string;
        reservedQty: number;
    }>;
    updateSupplier(id: string, tenantId: string, dto: CreateSupplierDto): Promise<{
        name: string;
        email: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        phone: string | null;
        address: string | null;
    }>;
    deleteSupplier(id: string, tenantId: string): Promise<{
        name: string;
        email: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        phone: string | null;
        address: string | null;
    }>;
    getStockMovements(tenantId: string, page: number, limit: number, productId?: string): Promise<{
        data: ({
            product: {
                name: string;
                id: string;
                sku: string;
            };
        } & {
            type: import(".prisma/client").$Enums.StockMovementType;
            id: string;
            createdAt: Date;
            tenantId: string;
            reference: string | null;
            reason: string | null;
            quantity: number;
            productId: string;
        })[];
        total: number;
        page: number;
        limit: number;
        pages: number;
    }>;
    getAnalytics(tenantId: string): Promise<{
        metrics: {
            totalValue: number;
            totalSkus: number;
            lowStockCount: number;
            totalSuppliers: number;
            totalItems: number;
        };
        movementTrends: {
            month: string;
            inVolume: number;
            outVolume: number;
        }[];
        recentMovements: ({
            product: {
                name: string;
                sku: string;
            };
        } & {
            type: import(".prisma/client").$Enums.StockMovementType;
            id: string;
            createdAt: Date;
            tenantId: string;
            reference: string | null;
            reason: string | null;
            quantity: number;
            productId: string;
        })[];
    }>;
}
