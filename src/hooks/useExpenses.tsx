import { useState, useEffect } from 'react';
import { Expense, Salary, MonthlyExpenseSummary } from '../types';
import { storageService } from '../services/storage';
import { useAuth } from './useAuth';

export function useExpenses() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [salaries, setSalaries] = useState<Salary[]>([]);
  const [monthlySummary, setMonthlySummary] = useState<MonthlyExpenseSummary | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadExpensesData();
    }
  }, [user]);

  const loadExpensesData = () => {
    if (!user) return;

    setLoading(true);
    try {
      const userExpenses = storageService.getExpenses(user.id);
      const userSalaries = storageService.getSalaries(user.id);
      
      setExpenses(userExpenses);
      setSalaries(userSalaries);

      // Calculate monthly summary for current month
      const currentMonth = new Date().toISOString().substring(0, 7); // YYYY-MM
      const monthlyExpenses = userExpenses.filter(expense => 
        expense.date.startsWith(currentMonth)
      );
      
      const monthlySalary = userSalaries
        .filter(salary => salary.month === currentMonth)
        .reduce((sum, salary) => sum + salary.amount, 0);

      const totalExpenses = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      
      const categoryBreakdown = monthlyExpenses.reduce((breakdown, expense) => {
        breakdown[expense.category] = (breakdown[expense.category] || 0) + expense.amount;
        return breakdown;
      }, {} as Record<string, number>);

      setMonthlySummary({
        month: currentMonth,
        totalExpenses,
        categoryBreakdown,
        salary: monthlySalary,
        savings: monthlySalary - totalExpenses
      });

    } catch (error) {
      console.error('Error loading expenses data:', error);
    } finally {
      setLoading(false);
    }
  };

  const addExpense = (expenseData: Omit<Expense, 'id'>) => {
    if (!user) return null;
    const newExpense = storageService.addExpense(user.id, expenseData);
    loadExpensesData();
    return newExpense;
  };

  const updateExpense = (expenseId: string, updates: Partial<Expense>) => {
    if (!user) return null;
    const updated = storageService.updateExpense(user.id, expenseId, updates);
    if (updated) {
      loadExpensesData();
    }
    return updated;
  };

  const deleteExpense = (expenseId: string) => {
    if (!user) return false;
    const deleted = storageService.deleteExpense(user.id, expenseId);
    if (deleted) {
      loadExpensesData();
    }
    return deleted;
  };

  const addSalary = (salaryData: Omit<Salary, 'id'>) => {
    if (!user) return null;
    const newSalary = storageService.addSalary(user.id, salaryData);
    loadExpensesData();
    return newSalary;
  };

  const updateSalary = (salaryId: string, updates: Partial<Salary>) => {
    if (!user) return null;
    const updated = storageService.updateSalary(user.id, salaryId, updates);
    if (updated) {
      loadExpensesData();
    }
    return updated;
  };

  const deleteSalary = (salaryId: string) => {
    if (!user) return false;
    const deleted = storageService.deleteSalary(user.id, salaryId);
    if (deleted) {
      loadExpensesData();
    }
    return deleted;
  };

  const getExpensesByMonth = (month: string) => {
    return expenses.filter(expense => expense.date.startsWith(month));
  };

  const getSalaryByMonth = (month: string) => {
    return salaries.filter(salary => salary.month === month);
  };

  const getMonthlySummary = (month: string): MonthlyExpenseSummary => {
    const monthlyExpenses = getExpensesByMonth(month);
    const monthlySalaries = getSalaryByMonth(month);
    
    const totalExpenses = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const totalSalary = monthlySalaries.reduce((sum, salary) => sum + salary.amount, 0);
    
    const categoryBreakdown = monthlyExpenses.reduce((breakdown, expense) => {
      breakdown[expense.category] = (breakdown[expense.category] || 0) + expense.amount;
      return breakdown;
    }, {} as Record<string, number>);

    return {
      month,
      totalExpenses,
      categoryBreakdown,
      salary: totalSalary,
      savings: totalSalary - totalExpenses
    };
  };

  const exportToCSV = () => {
    const csvData = [
      ['Date', 'Category', 'Description', 'Amount'],
      ...expenses.map(expense => [
        expense.date,
        expense.category,
        expense.description,
        expense.amount.toString()
      ])
    ];
    
    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return {
    expenses,
    salaries,
    monthlySummary,
    loading,
    addExpense,
    updateExpense,
    deleteExpense,
    addSalary,
    updateSalary,
    deleteSalary,
    getExpensesByMonth,
    getSalaryByMonth,
    getMonthlySummary,
    exportToCSV
  };
}