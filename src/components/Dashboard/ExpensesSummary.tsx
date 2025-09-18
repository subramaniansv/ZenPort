import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import { MonthlyExpenseSummary } from '../../types';
import { DollarSign, TrendingUp, TrendingDown } from 'lucide-react';

interface ExpensesSummaryProps {
  monthlySummary: MonthlyExpenseSummary | null;
}

export function ExpensesSummary({ monthlySummary }: ExpensesSummaryProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (!monthlySummary) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Monthly Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500">No expense data available for this month</p>
        </CardContent>
      </Card>
    );
  }

  const savingsRate = monthlySummary.salary > 0 
    ? (monthlySummary.savings / monthlySummary.salary) * 100 
    : 0;
  
  const expenseRate = monthlySummary.salary > 0 
    ? (monthlySummary.totalExpenses / monthlySummary.salary) * 100 
    : 0;

  // Get top expense categories
  const topCategories = Object.entries(monthlySummary.categoryBreakdown)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Monthly Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4 text-blue-600" />
              <span className="text-sm">Income</span>
            </div>
            <span className="text-lg">{formatCurrency(monthlySummary.salary)}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingDown className="h-4 w-4 text-red-600" />
              <span className="text-sm">Expenses</span>
            </div>
            <span className="text-lg text-red-600">{formatCurrency(monthlySummary.totalExpenses)}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <span className="text-sm">Savings</span>
            </div>
            <span className={`text-lg ${monthlySummary.savings >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(monthlySummary.savings)}
            </span>
          </div>

          <div className="pt-2">
            <div className="flex justify-between mb-2">
              <span className="text-sm">Savings Rate</span>
              <span className="text-sm">{savingsRate.toFixed(1)}%</span>
            </div>
            <Progress value={Math.max(0, savingsRate)} className="h-2" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Top Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {topCategories.length > 0 ? (
              topCategories.map(([category, amount], index) => {
                const percentage = monthlySummary.totalExpenses > 0 
                  ? (amount / monthlySummary.totalExpenses) * 100 
                  : 0;
                
                return (
                  <div key={category} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">{category}</span>
                      <div className="text-right">
                        <div className="text-sm">{formatCurrency(amount)}</div>
                        <div className="text-xs text-gray-500">{percentage.toFixed(1)}%</div>
                      </div>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-gray-500">No expense categories this month</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}