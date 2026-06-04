export declare class CreateProductDto {
    sku: string;
    name: string;
    description?: string;
    price: number;
    cost: number;
    reorderPoint?: number;
    category?: string;
    supplierId?: string;
    initialQty: number;
}
export declare class UpdateStockDto {
    quantity: number;
    operation: 'ADD' | 'SUBTRACT' | 'SET';
    reason?: string;
    reference?: string;
}
export declare class CreateSupplierDto {
    name: string;
    email?: string;
    phone?: string;
    address?: string;
}
