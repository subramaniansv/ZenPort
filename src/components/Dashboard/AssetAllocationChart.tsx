import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Portfolio } from '../../types';

interface AssetAllocationChartProps {
  portfolio: Portfolio;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export function AssetAllocationChart({ portfolio }: AssetAllocationChartProps) {
  const data = [
    {
      name: 'Stocks',
      value: portfolio.stocks.reduce((sum, stock) => sum + (stock.marketValue || 0), 0),
      count: portfolio.stocks.length
    },
    {
      name: 'Precious Metals',
      value: portfolio.preciousMetals.reduce((sum, metal) => sum + (metal.currentValue || 0), 0),
      count: portfolio.preciousMetals.length
    },
    {
      name: 'Funds',
      value: portfolio.funds.reduce((sum, fund) => sum + (fund.currentValue || 0), 0),
      count: portfolio.funds.length
    }
  ].filter(item => item.value > 0);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium">{data.name}</p>
          <p className="text-blue-600">{formatCurrency(data.value)}</p>
          <p className="text-sm text-gray-500">{data.count} assets</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Asset Allocation</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-80 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <p>No portfolio data available</p>
              <p className="text-sm">Add some investments to see the allocation</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}