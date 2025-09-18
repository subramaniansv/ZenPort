import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { TrendingUp, TrendingDown, DollarSign, PieChart } from 'lucide-react';
import { Portfolio } from '../../types';

interface PortfolioSummaryProps {
  portfolio: Portfolio;
}

export function PortfolioSummary({ portfolio }: PortfolioSummaryProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (percentage: number) => {
    return `${percentage >= 0 ? '+' : ''}${percentage.toFixed(2)}%`;
  };

  const isPositive = portfolio.gainLoss >= 0;

  const assetAllocation = [
    { 
      label: 'Stocks', 
      value: portfolio.stocks.reduce((sum, stock) => sum + (stock.marketValue || 0), 0),
      count: portfolio.stocks.length
    },
    { 
      label: 'Precious Metals', 
      value: portfolio.preciousMetals.reduce((sum, metal) => sum + (metal.currentValue || 0), 0),
      count: portfolio.preciousMetals.length
    },
    { 
      label: 'Funds', 
      value: portfolio.funds.reduce((sum, fund) => sum + (fund.currentValue || 0), 0),
      count: portfolio.funds.length
    },
  ].filter(asset => asset.value > 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm">Total Invested</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl">{formatCurrency(portfolio.totalInvested)}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm">Current Value</CardTitle>
          <PieChart className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl">{formatCurrency(portfolio.currentValue)}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm">Total Gain/Loss</CardTitle>
          {isPositive ? (
            <TrendingUp className="h-4 w-4 text-green-600" />
          ) : (
            <TrendingDown className="h-4 w-4 text-red-600" />
          )}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(portfolio.gainLoss)}
          </div>
          <p className={`text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {formatPercentage(portfolio.gainLossPercentage)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm">Asset Allocation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {assetAllocation.map((asset, index) => {
              const percentage = portfolio.currentValue > 0 
                ? (asset.value / portfolio.currentValue * 100).toFixed(1)
                : '0.0';
              
              return (
                <div key={index} className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm">{asset.label}</span>
                    <Badge variant="secondary" className="text-xs">
                      {asset.count}
                    </Badge>
                  </div>
                  <span className="text-sm">{percentage}%</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}