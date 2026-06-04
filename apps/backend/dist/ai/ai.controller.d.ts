import { AiService } from './ai.service';
import { ForecastPoint } from './types';
export declare class AiController {
    private aiService;
    constructor(aiService: AiService);
    getForecast(tenantId: string, periods: number): Promise<ForecastPoint[]>;
    getInventoryForecast(tenantId: string): Promise<any>;
    getInsights(tenantId: string): Promise<any>;
}
