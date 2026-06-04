import { Controller, Get, Query, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { TenantId } from '../common/decorators/tenant.decorator';
import { ForecastPoint } from './types';

@ApiTags('AI Forecasting')
@ApiBearerAuth()
@Controller('ai')
export class AiController {
  constructor(private aiService: AiService) {}

  @Get('forecast')
  @ApiOperation({ summary: 'Revenue demand forecast (moving average)' })
  async getForecast(
    @TenantId() tenantId: string,
    @Query('periods', new DefaultValuePipe(6), ParseIntPipe) periods: number,
  ): Promise<ForecastPoint[]> {
    return this.aiService.getForecast(tenantId, undefined, periods);
  }

  @Get('inventory-forecast')
  @ApiOperation({ summary: 'Inventory stockout forecast' })
  async getInventoryForecast(
    @TenantId() tenantId: string,
  ): Promise<any> {
    return this.aiService.getInventoryForecast(tenantId);
  }

  @Get('insights')
  @ApiOperation({ summary: 'Revenue growth insights' })
  async getInsights(
    @TenantId() tenantId: string,
  ): Promise<any> {
    return this.aiService.getRevenueInsights(tenantId);
  }
}