export interface ForecastPoint {
    period: string;
    actual?: number;
    forecast: number;
    confidence: number;
}
