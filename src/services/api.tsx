import { Stock, PreciousMetal, Fund, Expense, Salary } from '../types';

class APIService {
  // Mock stock prices - in real app, integrate with Yahoo Finance, Alpha Vantage, etc.
  async getStockPrice(ticker: string): Promise<number> {
    const mockPrices: Record<string, number> = {
      'AAPL': 195.89,
      'GOOGL': 2847.52,
      'MSFT': 414.67,
      'TSLA': 248.50,
      'AMZN': 3441.85,
      'NFLX': 487.12,
      'NVDA': 875.43,
      'META': 325.67,
      'RELIANCE': 2456.75,
      'TCS': 3587.90,
      'INFY': 1432.60,
      'HDFC': 1687.45,
      'ITC': 412.30,
      'WIPRO': 542.85,
      'BHARTIARTL': 1156.70,
      'HCLTECH': 1289.45
    };
    
    return new Promise((resolve) => {
      setTimeout(() => {
        const basePrice = mockPrices[ticker.toUpperCase()] || 100;
        // Add some random variation (-5% to +5%)
        const variation = (Math.random() - 0.5) * 0.1;
        const price = basePrice * (1 + variation);
        resolve(Math.round(price * 100) / 100);
      }, 300);
    });
  }

  // Mock precious metals prices
  async getPreciousMetalPrice(type: 'gold' | 'silver'): Promise<number> {
    const mockPrices = {
      gold: 6420, // per gram in INR
      silver: 78.50 // per gram in INR
    };
    
    return new Promise((resolve) => {
      setTimeout(() => {
        const basePrice = mockPrices[type];
        const variation = (Math.random() - 0.5) * 0.02; // 2% variation
        const price = basePrice * (1 + variation);
        resolve(Math.round(price * 100) / 100);
      }, 300);
    });
  }

  // Mock fund NAV prices
  async getFundNav(fundName: string): Promise<number> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const baseNav = 45 + Math.random() * 200; // Random NAV between 45-245
        resolve(Math.round(baseNav * 100) / 100);
      }, 300);
    });
  }

  // Currency conversion (mock)
  async convertCurrency(from: string, to: string, amount: number): Promise<number> {
    const mockRates: Record<string, number> = {
      'USD_INR': 83.25,
      'INR_USD': 0.012
    };
    
    return new Promise((resolve) => {
      setTimeout(() => {
        const rate = mockRates[`${from}_${to}`] || 1;
        resolve(Math.round(amount * rate * 100) / 100);
      }, 200);
    });
  }

  // Market news (mock)
  async getMarketNews(): Promise<Array<{title: string, summary: string, url: string}>> {
    const mockNews = [
      {
        title: "Tech Stocks Rally on AI Optimism",
        summary: "Major technology companies see gains as artificial intelligence investments show promise",
        url: "#"
      },
      {
        title: "Gold Prices Steady Amid Economic Uncertainty",
        summary: "Precious metals maintain value as investors seek safe-haven assets",
        url: "#"
      },
      {
        title: "Indian Markets Show Resilience",
        summary: "Domestic equities continue upward trend supported by strong fundamentals",
        url: "#"
      }
    ];
    
    return new Promise((resolve) => {
      setTimeout(() => resolve(mockNews), 400);
    });
  }
}

export const apiService = new APIService();