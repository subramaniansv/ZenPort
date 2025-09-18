import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Portfolio, Expense, Salary } from '../../types';

interface AnalyticsDashboardProps {
  portfolio: Portfolio;
  expenses: Expense[];
  salaries: Salary[];
}

export function AnalyticsDashboard({ portfolio, expenses, salaries }: AnalyticsDashboardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Portfolio allocation data
  const portfolioAllocation = [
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

  // Monthly expense vs income data (last 6 months)
  const getMonthlyData = () => {
    const months = [];
    const current = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(current.getFullYear(), current.getMonth() - i, 1);
      const monthStr = date.toISOString().substring(0, 7);
      const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      
      const monthExpenses = expenses
        .filter(expense => expense.date.startsWith(monthStr))
        .reduce((sum, expense) => sum + expense.amount, 0);
      
      const monthSalary = salaries
        .filter(salary => salary.month === monthStr)
        .reduce((sum, salary) => sum + salary.amount, 0);
      
      months.push({
        month: monthName,
        income: monthSalary,
        expenses: monthExpenses,
        savings: monthSalary - monthExpenses
      });
    }
    
    return months;
  };

  const monthlyData = getMonthlyData();

  // Expense categories data (last 3 months)
  const getExpenseCategoriesData = () => {
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    
    const recentExpenses = expenses.filter(expense => 
      new Date(expense.date) >= threeMonthsAgo
    );

    const categoryTotals = recentExpenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(categoryTotals)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 8); // Top 8 categories
  };

  const expenseCategoriesData = getExpenseCategoriesData();

  // Portfolio performance over time (simulated data)
  const getPortfolioPerformance = () => {
    const months = [];
    const current = new Date();
    let currentValue = portfolio.totalInvested;
    
    for (let i = 11; i >= 0; i--) {
      const date = new Date(current.getFullYear(), current.getMonth() - i, 1);
      const monthName = date.toLocaleDateString('en-US', { month: 'short' });
      
      // Simulate some growth/volatility
      const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
      currentValue = currentValue * (1 + variation);
      
      months.push({
        month: monthName,
        value: Math.max(0, currentValue)
      });
    }
    
    // Set last month to actual current value
    if (months.length > 0) {
      months[months.length - 1].value = portfolio.currentValue;
    }
    
    return months;
  };

  const performanceData = getPortfolioPerformance();

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7300'];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const PieCustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium">{data.name || data.category}</p>
          <p className="text-blue-600">{formatCurrency(data.value || data.amount)}</p>
          {data.count && <p className="text-sm text-gray-500">{data.count} items</p>}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">Analytics Dashboard</h2>
        <p className="text-gray-600">Comprehensive view of your financial performance</p>
      </div>

      {/* Top Level Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl">{formatCurrency(portfolio.currentValue)}</div>
            <p className="text-xs text-muted-foreground">Portfolio Value</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className={`text-2xl ${portfolio.gainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(portfolio.gainLoss)}
            </div>
            <p className="text-xs text-muted-foreground">Total Gain/Loss</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl">
              {monthlyData.length > 0 ? formatCurrency(monthlyData[monthlyData.length - 1].savings) : '₹0'}
            </div>
            <p className="text-xs text-muted-foreground">Last Month Savings</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl">
              {portfolioAllocation.reduce((sum, item) => sum + item.count, 0)}
            </div>
            <p className="text-xs text-muted-foreground">Total Assets</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Portfolio Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    name="Portfolio Value"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Asset Allocation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={portfolioAllocation}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {portfolioAllocation.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieCustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Income vs Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="income" fill="#00C49F" name="Income" />
                  <Bar dataKey="expenses" fill="#FF8042" name="Expenses" />
                  <Bar dataKey="savings" fill="#0088FE" name="Savings" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expense Categories (Last 3 Months)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {expenseCategoriesData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseCategoriesData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="amount"
                    >
                      {expenseCategoriesData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<PieCustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <p>No expense data available</p>
                    <p className="text-sm">Add some expenses to see the breakdown</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Summary Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Key Financial Ratios</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-lg font-medium">
                {portfolio.totalInvested > 0 ? 
                  `${((portfolio.currentValue / portfolio.totalInvested - 1) * 100).toFixed(1)}%` : 
                  '0.0%'
                }
              </div>
              <div className="text-sm text-gray-600">Portfolio Return</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-lg font-medium">
                {monthlyData.length > 0 && monthlyData[monthlyData.length - 1].income > 0 ?
                  `${((monthlyData[monthlyData.length - 1].savings / monthlyData[monthlyData.length - 1].income) * 100).toFixed(1)}%` :
                  '0.0%'
                }
              </div>
              <div className="text-sm text-gray-600">Savings Rate</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-lg font-medium">
                {formatCurrency(
                  monthlyData.reduce((sum, month) => sum + month.expenses, 0) / Math.max(1, monthlyData.length)
                )}
              </div>
              <div className="text-sm text-gray-600">Avg Monthly Expense</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-lg font-medium">
                {monthlyData.length > 0 && monthlyData[monthlyData.length - 1].income > 0 ?
                  `${((monthlyData[monthlyData.length - 1].expenses / monthlyData[monthlyData.length - 1].income) * 100).toFixed(1)}%` :
                  '0.0%'
                }
              </div>
              <div className="text-sm text-gray-600">Expense Ratio</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}