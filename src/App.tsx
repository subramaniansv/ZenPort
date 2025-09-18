import { useState } from 'react';
import { Layout } from './components/Layout';
import { LoginForm } from './components/Auth/LoginForm';
import { RegisterForm } from './components/Auth/RegisterForm';
import { PortfolioSummary } from './components/Dashboard/PortfolioSummary';
import { AssetAllocationChart } from './components/Dashboard/AssetAllocationChart';
import { TopPerformers } from './components/Dashboard/TopPerformers';
import { ExpensesSummary } from './components/Dashboard/ExpensesSummary';
import { StocksTable } from './components/Stocks/StocksTable';
import { MetalsTable } from './components/PreciousMetals/MetalsTable';
import { FundsTable } from './components/Funds/FundsTable';
import { ExpensesView } from './components/Expenses/ExpensesView';
import { AnalyticsDashboard } from './components/Analytics/AnalyticsDashboard';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { usePortfolio } from './hooks/usePortfolio';
import { useExpenses } from './hooks/useExpenses';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner@2.0.3';

function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl text-gray-900">
            Portfolio Tracker
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Manage your investments and expenses in one place
          </p>
        </div>
        {isLogin ? (
          <LoginForm onToggleMode={() => setIsLogin(false)} />
        ) : (
          <RegisterForm onToggleMode={() => setIsLogin(true)} />
        )}
      </div>
    </div>
  );
}

function MainApp() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  const portfolio = usePortfolio();
  const expenses = useExpenses();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  const handleStockAction = async (action: string, ...args: any[]) => {
    try {
      let result;
      switch (action) {
        case 'add':
          result = await portfolio.addStock(args[0]);
          break;
        case 'update':
          result = await portfolio.updateStock(args[0], args[1]);
          break;
        case 'delete':
          result = await portfolio.deleteStock(args[0]);
          break;
      }
      if (result !== false) {
        toast.success(`Stock ${action}ed successfully`);
      }
    } catch (error) {
      toast.error(`Failed to ${action} stock`);
    }
  };

  const handleMetalAction = async (action: string, ...args: any[]) => {
    try {
      let result;
      switch (action) {
        case 'add':
          result = await portfolio.addPreciousMetal(args[0]);
          break;
        case 'update':
          result = await portfolio.updatePreciousMetal(args[0], args[1]);
          break;
        case 'delete':
          result = await portfolio.deletePreciousMetal(args[0]);
          break;
      }
      if (result !== false) {
        toast.success(`Precious metal ${action}ed successfully`);
      }
    } catch (error) {
      toast.error(`Failed to ${action} precious metal`);
    }
  };

  const handleFundAction = async (action: string, ...args: any[]) => {
    try {
      let result;
      switch (action) {
        case 'add':
          result = await portfolio.addFund(args[0]);
          break;
        case 'update':
          result = await portfolio.updateFund(args[0], args[1]);
          break;
        case 'delete':
          result = await portfolio.deleteFund(args[0]);
          break;
      }
      if (result !== false) {
        toast.success(`Fund ${action}ed successfully`);
      }
    } catch (error) {
      toast.error(`Failed to ${action} fund`);
    }
  };

  const handleExpenseAction = (action: string, ...args: any[]) => {
    try {
      let result;
      switch (action) {
        case 'add':
          result = expenses.addExpense(args[0]);
          break;
        case 'update':
          result = expenses.updateExpense(args[0], args[1]);
          break;
        case 'delete':
          result = expenses.deleteExpense(args[0]);
          break;
      }
      if (result !== false) {
        toast.success(`Expense ${action}ed successfully`);
      }
    } catch (error) {
      toast.error(`Failed to ${action} expense`);
    }
  };

  const handleSalaryAction = (action: string, ...args: any[]) => {
    try {
      let result;
      switch (action) {
        case 'add':
          result = expenses.addSalary(args[0]);
          break;
        case 'update':
          result = expenses.updateSalary(args[0], args[1]);
          break;
        case 'delete':
          result = expenses.deleteSalary(args[0]);
          break;
      }
      if (result !== false) {
        toast.success(`Salary ${action}ed successfully`);
      }
    } catch (error) {
      toast.error(`Failed to ${action} salary`);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-8">
            <PortfolioSummary portfolio={portfolio.portfolio} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <AssetAllocationChart portfolio={portfolio.portfolio} />
              <ExpensesSummary monthlySummary={expenses.monthlySummary} />
            </div>
            <TopPerformers portfolio={portfolio.portfolio} />
          </div>
        );

      case 'stocks':
        return (
          <StocksTable
            stocks={portfolio.stocks}
            onAdd={(data) => handleStockAction('add', data)}
            onUpdate={(id, updates) => handleStockAction('update', id, updates)}
            onDelete={(id) => handleStockAction('delete', id)}
            onRefresh={portfolio.refreshPrices}
            loading={portfolio.loading}
          />
        );

      case 'precious-metals':
        return (
          <MetalsTable
            metals={portfolio.preciousMetals}
            onAdd={(data) => handleMetalAction('add', data)}
            onUpdate={(id, updates) => handleMetalAction('update', id, updates)}
            onDelete={(id) => handleMetalAction('delete', id)}
            onRefresh={portfolio.refreshPrices}
            loading={portfolio.loading}
          />
        );

      case 'funds':
        return (
          <FundsTable
            funds={portfolio.funds}
            onAdd={(data) => handleFundAction('add', data)}
            onUpdate={(id, updates) => handleFundAction('update', id, updates)}
            onDelete={(id) => handleFundAction('delete', id)}
            onRefresh={portfolio.refreshPrices}
            loading={portfolio.loading}
          />
        );

      case 'expenses':
        return (
          <ExpensesView
            expenses={expenses.expenses}
            salaries={expenses.salaries}
            onAddExpense={(data) => handleExpenseAction('add', data)}
            onUpdateExpense={(id, updates) => handleExpenseAction('update', id, updates)}
            onDeleteExpense={(id) => handleExpenseAction('delete', id)}
            onAddSalary={(data) => handleSalaryAction('add', data)}
            onUpdateSalary={(id, updates) => handleSalaryAction('update', id, updates)}
            onDeleteSalary={(id) => handleSalaryAction('delete', id)}
            onExportCSV={expenses.exportToCSV}
          />
        );

      case 'analytics':
        return (
          <AnalyticsDashboard
            portfolio={portfolio.portfolio}
            expenses={expenses.expenses}
            salaries={expenses.salaries}
          />
        );

      default:
        return <div>Page not found</div>;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
      <Toaster />
    </AuthProvider>
  );
}