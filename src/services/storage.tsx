import { Stock, PreciousMetal, Fund, Expense, Salary } from '../types';

class StorageService {
  private getStorageKey(userId: string, type: string): string {
    return `portfolio_${userId}_${type}`;
  }

  // Stocks
  getStocks(userId: string): Stock[] {
    const stored = localStorage.getItem(this.getStorageKey(userId, 'stocks'));
    return stored ? JSON.parse(stored) : [];
  }

  saveStocks(userId: string, stocks: Stock[]): void {
    localStorage.setItem(this.getStorageKey(userId, 'stocks'), JSON.stringify(stocks));
  }

  addStock(userId: string, stock: Omit<Stock, 'id'>): Stock {
    const stocks = this.getStocks(userId);
    const newStock: Stock = {
      ...stock,
      id: Math.random().toString(36).substr(2, 9)
    };
    stocks.push(newStock);
    this.saveStocks(userId, stocks);
    return newStock;
  }

  updateStock(userId: string, stockId: string, updates: Partial<Stock>): Stock | null {
    const stocks = this.getStocks(userId);
    const index = stocks.findIndex(s => s.id === stockId);
    if (index === -1) return null;
    
    stocks[index] = { ...stocks[index], ...updates };
    this.saveStocks(userId, stocks);
    return stocks[index];
  }

  deleteStock(userId: string, stockId: string): boolean {
    const stocks = this.getStocks(userId);
    const filtered = stocks.filter(s => s.id !== stockId);
    if (filtered.length === stocks.length) return false;
    
    this.saveStocks(userId, filtered);
    return true;
  }

  // Precious Metals
  getPreciousMetals(userId: string): PreciousMetal[] {
    const stored = localStorage.getItem(this.getStorageKey(userId, 'precious_metals'));
    return stored ? JSON.parse(stored) : [];
  }

  savePreciousMetals(userId: string, metals: PreciousMetal[]): void {
    localStorage.setItem(this.getStorageKey(userId, 'precious_metals'), JSON.stringify(metals));
  }

  addPreciousMetal(userId: string, metal: Omit<PreciousMetal, 'id'>): PreciousMetal {
    const metals = this.getPreciousMetals(userId);
    const newMetal: PreciousMetal = {
      ...metal,
      id: Math.random().toString(36).substr(2, 9)
    };
    metals.push(newMetal);
    this.savePreciousMetals(userId, metals);
    return newMetal;
  }

  updatePreciousMetal(userId: string, metalId: string, updates: Partial<PreciousMetal>): PreciousMetal | null {
    const metals = this.getPreciousMetals(userId);
    const index = metals.findIndex(m => m.id === metalId);
    if (index === -1) return null;
    
    metals[index] = { ...metals[index], ...updates };
    this.savePreciousMetals(userId, metals);
    return metals[index];
  }

  deletePreciousMetal(userId: string, metalId: string): boolean {
    const metals = this.getPreciousMetals(userId);
    const filtered = metals.filter(m => m.id !== metalId);
    if (filtered.length === metals.length) return false;
    
    this.savePreciousMetals(userId, filtered);
    return true;
  }

  // Funds
  getFunds(userId: string): Fund[] {
    const stored = localStorage.getItem(this.getStorageKey(userId, 'funds'));
    return stored ? JSON.parse(stored) : [];
  }

  saveFunds(userId: string, funds: Fund[]): void {
    localStorage.setItem(this.getStorageKey(userId, 'funds'), JSON.stringify(funds));
  }

  addFund(userId: string, fund: Omit<Fund, 'id'>): Fund {
    const funds = this.getFunds(userId);
    const newFund: Fund = {
      ...fund,
      id: Math.random().toString(36).substr(2, 9)
    };
    funds.push(newFund);
    this.saveFunds(userId, funds);
    return newFund;
  }

  updateFund(userId: string, fundId: string, updates: Partial<Fund>): Fund | null {
    const funds = this.getFunds(userId);
    const index = funds.findIndex(f => f.id === fundId);
    if (index === -1) return null;
    
    funds[index] = { ...funds[index], ...updates };
    this.saveFunds(userId, funds);
    return funds[index];
  }

  deleteFund(userId: string, fundId: string): boolean {
    const funds = this.getFunds(userId);
    const filtered = funds.filter(f => f.id !== fundId);
    if (filtered.length === funds.length) return false;
    
    this.saveFunds(userId, filtered);
    return true;
  }

  // Expenses
  getExpenses(userId: string): Expense[] {
    const stored = localStorage.getItem(this.getStorageKey(userId, 'expenses'));
    return stored ? JSON.parse(stored) : [];
  }

  saveExpenses(userId: string, expenses: Expense[]): void {
    localStorage.setItem(this.getStorageKey(userId, 'expenses'), JSON.stringify(expenses));
  }

  addExpense(userId: string, expense: Omit<Expense, 'id'>): Expense {
    const expenses = this.getExpenses(userId);
    const newExpense: Expense = {
      ...expense,
      id: Math.random().toString(36).substr(2, 9)
    };
    expenses.push(newExpense);
    this.saveExpenses(userId, expenses);
    return newExpense;
  }

  updateExpense(userId: string, expenseId: string, updates: Partial<Expense>): Expense | null {
    const expenses = this.getExpenses(userId);
    const index = expenses.findIndex(e => e.id === expenseId);
    if (index === -1) return null;
    
    expenses[index] = { ...expenses[index], ...updates };
    this.saveExpenses(userId, expenses);
    return expenses[index];
  }

  deleteExpense(userId: string, expenseId: string): boolean {
    const expenses = this.getExpenses(userId);
    const filtered = expenses.filter(e => e.id !== expenseId);
    if (filtered.length === expenses.length) return false;
    
    this.saveExpenses(userId, filtered);
    return true;
  }

  // Salary
  getSalaries(userId: string): Salary[] {
    const stored = localStorage.getItem(this.getStorageKey(userId, 'salaries'));
    return stored ? JSON.parse(stored) : [];
  }

  saveSalaries(userId: string, salaries: Salary[]): void {
    localStorage.setItem(this.getStorageKey(userId, 'salaries'), JSON.stringify(salaries));
  }

  addSalary(userId: string, salary: Omit<Salary, 'id'>): Salary {
    const salaries = this.getSalaries(userId);
    const newSalary: Salary = {
      ...salary,
      id: Math.random().toString(36).substr(2, 9)
    };
    salaries.push(newSalary);
    this.saveSalaries(userId, salaries);
    return newSalary;
  }

  updateSalary(userId: string, salaryId: string, updates: Partial<Salary>): Salary | null {
    const salaries = this.getSalaries(userId);
    const index = salaries.findIndex(s => s.id === salaryId);
    if (index === -1) return null;
    
    salaries[index] = { ...salaries[index], ...updates };
    this.saveSalaries(userId, salaries);
    return salaries[index];
  }

  deleteSalary(userId: string, salaryId: string): boolean {
    const salaries = this.getSalaries(userId);
    const filtered = salaries.filter(s => s.id !== salaryId);
    if (filtered.length === salaries.length) return false;
    
    this.saveSalaries(userId, filtered);
    return true;
  }

  // Clear all data for user
  clearAllData(userId: string): void {
    const keys = ['stocks', 'precious_metals', 'funds', 'expenses', 'salaries'];
    keys.forEach(key => {
      localStorage.removeItem(this.getStorageKey(userId, key));
    });
  }
}

export const storageService = new StorageService();