export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  product: string;
  category: string;
  amount: number; // Revenue/sales value
  quantity: number;
  cost: number; // Cost of Goods Sold (COGS)
  customer: string; // Client / Company name
  region: string; // e.g. North America, Europe, APAC, Latin America
  channel: 'Direct' | 'Online Store' | 'Reseller' | 'Enterprise';
  status: 'Completed' | 'Pending' | 'Refunded';
}

export interface SalesMetrics {
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  grossMargin: number; // (Profit / Revenue) * 100
  totalQuantity: number;
  averageOrderValue: number;
  refundRate: number; // % of transaction amounts that are refunded
}

export interface CategorySummary {
  category: string;
  revenue: number;
  profit: number;
  quantity: number;
}

export interface RegionSummary {
  region: string;
  revenue: number;
  profit: number;
}

export interface TrendDataPoint {
  date: string; // Month/Year or Day
  revenue: number;
  profit: number;
}

export interface AIAnalysisRequest {
  transactions: Transaction[];
  question?: string;
  focusType: 'overview' | 'anomalies' | 'growth' | 'chat';
}

export interface AIAnalysisResponse {
  summary: string;
  recommendations: string[];
  anomalies: string[];
}
