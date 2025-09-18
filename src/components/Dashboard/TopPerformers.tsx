import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Portfolio } from '../../types';

interface TopPerformersProps {
  portfolio: Portfolio;
}

export function TopPerformers({ portfolio }: TopPerformersProps) {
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

  // Combine all assets with performance data
  const allAssets = [
    ...portfolio.stocks.map(stock => ({
      name: stock.ticker,
      type: 'Stock',
      gainLoss: stock.gainLoss || 0,
      gainLossPercentage: stock.gainLossPercentage || 0,
      currentValue: stock.marketValue || 0
    })),
    ...portfolio.preciousMetals.map(metal => ({
      name: metal.type.charAt(0).toUpperCase() + metal.type.slice(1),
      type: 'Metal',
      gainLoss: metal.gainLoss || 0,
      gainLossPercentage: metal.gainLossPercentage || 0,
      currentValue: metal.currentValue || 0
    })),
    ...portfolio.funds.map(fund => ({
      name: fund.name,
      type: 'Fund',
      gainLoss: fund.gainLoss || 0,
      gainLossPercentage: fund.gainLossPercentage || 0,
      currentValue: fund.currentValue || 0
    }))
  ];

  // Get top 5 performers (highest percentage gains)
  const topPerformers = allAssets
    .sort((a, b) => b.gainLossPercentage - a.gainLossPercentage)
    .slice(0, 5);

  // Get worst 5 performers (lowest percentage gains/highest losses)
  const worstPerformers = allAssets
    .sort((a, b) => a.gainLossPercentage - b.gainLossPercentage)
    .slice(0, 5);

  const PerformersList = ({ performers, title, icon }: { 
    performers: typeof allAssets, 
    title: string,
    icon: React.ReactNode 
  }) => (
    <Card>
      <CardHeader className="flex flex-row items-center space-y-0 pb-2">
        <div className="flex items-center space-x-2">
          {icon}
          <CardTitle className="text-base">{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {performers.length > 0 ? (
            performers.map((asset, index) => (
              <div key={`${asset.name}-${index}`} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-sm">{asset.name}</span>
                  <Badge variant="outline" className="text-xs">
                    {asset.type}
                  </Badge>
                </div>
                <div className="text-right">
                  <div className={`text-sm ${
                    asset.gainLossPercentage >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatPercentage(asset.gainLossPercentage)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {formatCurrency(asset.currentValue)}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-500">No data available</p>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <PerformersList 
        performers={topPerformers} 
        title="Top Performers" 
        icon={<TrendingUp className="h-4 w-4 text-green-600" />}
      />
      <PerformersList 
        performers={worstPerformers} 
        title="Underperformers" 
        icon={<TrendingDown className="h-4 w-4 text-red-600" />}
      />
    </div>
  );
}