export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Stock {
  id: string;
  ticker: string;
  quantity: number;
  buyPrice: number;
  buyDate: string;
  convictionLevel: number; // 1-10
  investmentThesis: string;
  currentPrice?: number;
  marketValue?: number;
  gainLoss?: number;
  gainLossPercentage?: number;
}

export interface PreciousMetal {
  id: string;
  type: 'gold' | 'silver';
  quantity: number; // in grams
  avgBuyPrice: number; // per gram
  totalCost: number;
  currentPrice?: number; // per gram
  currentValue?: number;
  gainLoss?: number;
  gainLossPercentage?: number;
}

export interface Fund {
  id: string;
  name: string;
  type: 'mutual_fund' | 'etf' | 'cash';
  units: number;
  avgPrice: number;
  totalInvested: number;
  currentNav?: number;
  currentValue?: number;
  gainLoss?: number;
  gainLossPercentage?: number;
}

export interface Expense {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
}

export interface Salary {
  id: string;
  month: string;
  amount: number;
  date: string;
}

export interface Portfolio {
  stocks: Stock[];
  preciousMetals: PreciousMetal[];
  funds: Fund[];
  totalInvested: number;
  currentValue: number;
  gainLoss: number;
  gainLossPercentage: number;
}

export interface MonthlyExpenseSummary {
  month: string;
  totalExpenses: number;
  categoryBreakdown: Record<string, number>;
  salary: number;
  savings: number;
}

export interface DashboardData {
  portfolio: Portfolio;
  recentExpenses: Expense[];
  monthlySummary: MonthlyExpenseSummary;
}

export const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Rent & Utilities',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Healthcare',
  'Education',
  'Travel',
  'Investments',
  'Others'
] as const;

export type ExpenseCategory = typeof EXPENSE_CATEGORIES[number];