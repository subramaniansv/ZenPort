import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';
import { ExpenseForm } from './ExpenseForm';
import { SalaryForm } from './SalaryForm';
import { Expense, Salary } from '../../types';
import { Trash2, Download, Calendar, TrendingDown, TrendingUp, IndianRupee } from 'lucide-react';

interface ExpensesViewProps {
  expenses: Expense[];
  salaries: Salary[];
  onAddExpense: (expenseData: Omit<Expense, 'id'>) => void;
  onUpdateExpense: (expenseId: string, updates: Partial<Expense>) => void;
  onDeleteExpense: (expenseId: string) => void;
  onAddSalary: (salaryData: Omit<Salary, 'id'>) => void;
  onUpdateSalary: (salaryId: string, updates: Partial<Salary>) => void;
  onDeleteSalary: (salaryId: string) => void;
  onExportCSV: () => void;
}

// Define category colors
const getCategoryColor = (category: string) => {
  const colors = {
    'Food & Dining': 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300',
    'Rent & Utilities': 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
    'Transportation': 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
    'Shopping': 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300',
    'Entertainment': 'bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-300',
    'Healthcare': 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300',
    'Education': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-300',
    'Travel': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
    'Investments': 'bg-teal-100 text-teal-800 dark:bg-teal-900/20 dark:text-teal-300',
    'Others': 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300'
  };
  return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300';
};

export function ExpensesView({ 
  expenses = [], 
  salaries = [], 
  onAddExpense, 
  onUpdateExpense, 
  onDeleteExpense,
  onAddSalary,
  onUpdateSalary,
  onDeleteSalary,
  onExportCSV 
}: ExpensesViewProps) {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().substring(0, 7));

  // Memoized calculations for performance
  const { 
    monthlyExpenses, 
    monthlySalaries, 
    totalExpenses, 
    totalSalary, 
    savings,
    expensesByCategory,
    recentMonths 
  } = useMemo(() => {
    // Filter data by selected month
    const monthlyExpenses = expenses.filter(expense => expense.date.startsWith(selectedMonth));
    const monthlySalaries = salaries.filter(salary => salary.month === selectedMonth);

    // Calculate totals
    const totalExpenses = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const totalSalary = monthlySalaries.reduce((sum, salary) => sum + salary.amount, 0);
    const savings = totalSalary - totalExpenses;

    // Group expenses by category
    const expensesByCategory = monthlyExpenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);

    // Get recent months for selection
    const recentMonths = [];
    const current = new Date();
    for (let i = 0; i < 12; i++) {
      const date = new Date(current.getFullYear(), current.getMonth() - i, 1);
      recentMonths.push(date.toISOString().substring(0, 7));
    }

    return {
      monthlyExpenses,
      monthlySalaries,
      totalExpenses,
      totalSalary,
      savings,
      expensesByCategory,
      recentMonths
    };
  }, [expenses, salaries, selectedMonth]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-IN');
    } catch {
      return dateString;
    }
  };

  const formatMonthYear = (monthString: string) => {
    try {
      return new Date(monthString + '-01').toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long' 
      });
    } catch {
      return monthString;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl">Expenses & Salary</h2>
          <p className="text-muted-foreground">Track your income and expenses</p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-2 border border-input rounded-md bg-background text-foreground"
          >
            {recentMonths.map(month => (
              <option key={month} value={month}>
                {formatMonthYear(month)}
              </option>
            ))}
          </select>
          <Button variant="outline" size="sm" onClick={onExportCSV}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Monthly Income</p>
                <p className="text-2xl text-green-600">{formatCurrency(totalSalary)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingDown className="h-4 w-4 text-red-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Expenses</p>
                <p className="text-2xl text-red-600">{formatCurrency(totalExpenses)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <IndianRupee className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Net Savings</p>
                <p className={`text-2xl ${savings >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(savings)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">Savings Rate</p>
                <p className={`text-2xl ${savings >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {totalSalary > 0 ? ((savings / totalSalary) * 100).toFixed(1) : '0.0'}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="expenses" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="salary">Salary</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="expenses" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
              <CardTitle>Monthly Expenses</CardTitle>
              <ExpenseForm onSubmit={onAddExpense} />
            </CardHeader>
            <CardContent>
              {monthlyExpenses.length === 0 ? (
                <div className="text-center py-12">
                  <TrendingDown className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-2 text-sm">No expenses recorded</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    No expenses found for {formatMonthYear(selectedMonth)}
                  </p>
                  <div className="mt-6">
                    <ExpenseForm onSubmit={onAddExpense} />
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {monthlyExpenses
                        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                        .map((expense) => (
                          <TableRow key={expense.id}>
                            <TableCell>{formatDate(expense.date)}</TableCell>
                            <TableCell>
                              <Badge className={getCategoryColor(expense.category)} variant="secondary">
                                {expense.category}
                              </Badge>
                            </TableCell>
                            <TableCell className="max-w-xs truncate">{expense.description}</TableCell>
                            <TableCell className="text-right text-red-600">
                              {formatCurrency(expense.amount)}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end space-x-2">
                                <ExpenseForm
                                  expense={expense}
                                  onSubmit={(updates) => onUpdateExpense(expense.id, updates)}
                                  trigger={
                                    <Button variant="outline" size="sm">
                                      Edit
                                    </Button>
                                  }
                                />
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="outline" size="sm">
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Delete Expense</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Are you sure you want to delete this expense? This action cannot be undone.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => onDeleteExpense(expense.id)}>
                                        Delete
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="salary" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
              <CardTitle>Salary Records</CardTitle>
              <SalaryForm onSubmit={onAddSalary} />
            </CardHeader>
            <CardContent>
              {monthlySalaries.length === 0 ? (
                <div className="text-center py-12">
                  <TrendingUp className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-2 text-sm">No salary recorded</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    No salary found for {formatMonthYear(selectedMonth)}
                  </p>
                  <div className="mt-6">
                    <SalaryForm onSubmit={onAddSalary} />
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Month</TableHead>
                        <TableHead>Date Received</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {monthlySalaries.map((salary) => (
                        <TableRow key={salary.id}>
                          <TableCell>{formatMonthYear(salary.month)}</TableCell>
                          <TableCell>{formatDate(salary.date)}</TableCell>
                          <TableCell className="text-right text-green-600">
                            {formatCurrency(salary.amount)}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <SalaryForm
                                salary={salary}
                                onSubmit={(updates) => onUpdateSalary(salary.id, updates)}
                                trigger={
                                  <Button variant="outline" size="sm">
                                    Edit
                                  </Button>
                                }
                              />
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="outline" size="sm">
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Salary Record</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete this salary record? This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => onDeleteSalary(salary.id)}>
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Expense Categories</CardTitle>
              <p className="text-sm text-muted-foreground">
                Breakdown of expenses by category for {formatMonthYear(selectedMonth)}
              </p>
            </CardHeader>
            <CardContent>
              {Object.entries(expensesByCategory).length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-2 text-sm">No categories</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    No expense categories for {formatMonthYear(selectedMonth)}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.entries(expensesByCategory)
                    .sort(([, a], [, b]) => b - a)
                    .map(([category, amount]) => {
                      const percentage = totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;
                      return (
                        <div key={category} className="flex items-center justify-between p-4 rounded-lg border">
                          <div className="flex items-center space-x-3">
                            <Badge className={getCategoryColor(category)} variant="secondary">
                              {category}
                            </Badge>
                            <div className="text-sm text-muted-foreground">
                              {percentage.toFixed(1)}% of total
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">{formatCurrency(amount)}</div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}