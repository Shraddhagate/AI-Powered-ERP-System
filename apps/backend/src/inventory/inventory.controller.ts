import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { CreateProductDto, UpdateStockDto, CreateSupplierDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { TenantId } from '../common/decorators/tenant.decorator';

@ApiTags('Inventory')
@ApiBearerAuth()
@Controller('inventory')
export class InventoryController {
  constructor(private inventoryService: InventoryService) {}

  @Post('suppliers')
  createSupplier(@TenantId() tenantId: string, @Body() dto: CreateSupplierDto) {
    return this.inventoryService.createSupplier(tenantId, dto);
  }

  @Get('suppliers')
  getSuppliers(@TenantId() tenantId: string) {
    return this.inventoryService.getSuppliers(tenantId);
  }

  @Post('products')
  @ApiOperation({ summary: 'Create product with initial stock' })
  createProduct(@TenantId() tenantId: string, @Body() dto: CreateProductDto) {
    return this.inventoryService.createProduct(tenantId, dto);
  }

  @Get('products')
  @ApiOperation({ summary: 'List products with stock levels' })
  getProducts(
    @TenantId() tenantId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.inventoryService.getProducts(tenantId, page, limit);
  }

  @Get('products/low-stock')
  @ApiOperation({ summary: 'Get products below reorder threshold' })
  getLowStock(@TenantId() tenantId: string) {
    return this.inventoryService.getLowStockProducts(tenantId);
  }

  @Get('products/:id')
  getProduct(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.inventoryService.getProduct(id, tenantId);
  }

  @Patch('products/:id')
  @ApiOperation({ summary: 'Update product details' })
  updateProduct(
    @Param('id') id: string,
    @TenantId() tenantId: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.inventoryService.updateProduct(id, tenantId, dto);
  }

  @Patch('products/:id/stock')
  @ApiOperation({ summary: 'Update stock quantity' })
  updateStock(
    @Param('id') id: string,
    @TenantId() tenantId: string,
    @Body() dto: UpdateStockDto,
  ) {
    return this.inventoryService.updateStock(id, tenantId, dto);
  }

  @Patch('suppliers/:id')
  @ApiOperation({ summary: 'Update supplier' })
  updateSupplier(
    @Param('id') id: string,
    @TenantId() tenantId: string,
    @Body() dto: CreateSupplierDto,
  ) {
    return this.inventoryService.updateSupplier(id, tenantId, dto);
  }

  @Delete('suppliers/:id')
  @ApiOperation({ summary: 'Delete supplier' })
  deleteSupplier(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.inventoryService.deleteSupplier(id, tenantId);
  }

  @Get('movements')
  @ApiOperation({ summary: 'Get stock movements history' })
  getStockMovements(
    @TenantId() tenantId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('productId') productId?: string,
  ) {
    return this.inventoryService.getStockMovements(tenantId, page, limit, productId);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get inventory analytics metrics & trends' })
  getAnalytics(@TenantId() tenantId: string) {
    return this.inventoryService.getInventoryAnalytics(tenantId);
  }
}
