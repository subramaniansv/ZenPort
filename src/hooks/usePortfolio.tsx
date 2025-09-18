import { useState, useEffect } from 'react';
import { Stock, PreciousMetal, Fund, Portfolio } from '../types';
import { storageService } from '../services/storage';
import { apiService } from '../services/api';
import { useAuth } from './useAuth';

export function usePortfolio() {
  const { user } = useAuth();
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [preciousMetals, setPreciousMetals] = useState<PreciousMetal[]>([]);
  const [funds, setFunds] = useState<Fund[]>([]);
  const [loading, setLoading] = useState(false);
  const [portfolio, setPortfolio] = useState<Portfolio>({
    stocks: [],
    preciousMetals: [],
    funds: [],
    totalInvested: 0,
    currentValue: 0,
    gainLoss: 0,
    gainLossPercentage: 0
  });

  useEffect(() => {
    if (user) {
      loadPortfolioData();
    }
  }, [user]);

  const loadPortfolioData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const userStocks = storageService.getStocks(user.id);
      const userMetals = storageService.getPreciousMetals(user.id);
      const userFunds = storageService.getFunds(user.id);

      // Update stock prices
      const updatedStocks = await Promise.all(
        userStocks.map(async (stock) => {
          try {
            const currentPrice = await apiService.getStockPrice(stock.ticker);
            const marketValue = currentPrice * stock.quantity;
            const gainLoss = marketValue - (stock.buyPrice * stock.quantity);
            const gainLossPercentage = ((currentPrice - stock.buyPrice) / stock.buyPrice) * 100;

            return {
              ...stock,
              currentPrice,
              marketValue,
              gainLoss,
              gainLossPercentage
            };
          } catch (error) {
            return {
              ...stock,
              currentPrice: stock.buyPrice,
              marketValue: stock.buyPrice * stock.quantity,
              gainLoss: 0,
              gainLossPercentage: 0
            };
          }
        })
      );

      // Update precious metals prices
      const updatedMetals = await Promise.all(
        userMetals.map(async (metal) => {
          try {
            const currentPrice = await apiService.getPreciousMetalPrice(metal.type);
            const currentValue = currentPrice * metal.quantity;
            const gainLoss = currentValue - metal.totalCost;
            const gainLossPercentage = ((currentValue - metal.totalCost) / metal.totalCost) * 100;

            return {
              ...metal,
              currentPrice,
              currentValue,
              gainLoss,
              gainLossPercentage
            };
          } catch (error) {
            return {
              ...metal,
              currentPrice: metal.avgBuyPrice,
              currentValue: metal.totalCost,
              gainLoss: 0,
              gainLossPercentage: 0
            };
          }
        })
      );

      // Update fund NAVs
      const updatedFunds = await Promise.all(
        userFunds.map(async (fund) => {
          try {
            if (fund.type === 'cash') {
              return {
                ...fund,
                currentNav: 1,
                currentValue: fund.totalInvested,
                gainLoss: 0,
                gainLossPercentage: 0
              };
            }

            const currentNav = await apiService.getFundNav(fund.name);
            const currentValue = currentNav * fund.units;
            const gainLoss = currentValue - fund.totalInvested;
            const gainLossPercentage = ((currentValue - fund.totalInvested) / fund.totalInvested) * 100;

            return {
              ...fund,
              currentNav,
              currentValue,
              gainLoss,
              gainLossPercentage
            };
          } catch (error) {
            return {
              ...fund,
              currentNav: fund.avgPrice,
              currentValue: fund.totalInvested,
              gainLoss: 0,
              gainLossPercentage: 0
            };
          }
        })
      );

      setStocks(updatedStocks);
      setPreciousMetals(updatedMetals);
      setFunds(updatedFunds);

      // Calculate portfolio totals
      const stocksTotal = updatedStocks.reduce((sum, stock) => sum + (stock.marketValue || 0), 0);
      const stocksInvested = updatedStocks.reduce((sum, stock) => sum + (stock.buyPrice * stock.quantity), 0);
      
      const metalsTotal = updatedMetals.reduce((sum, metal) => sum + (metal.currentValue || 0), 0);
      const metalsInvested = updatedMetals.reduce((sum, metal) => sum + metal.totalCost, 0);
      
      const fundsTotal = updatedFunds.reduce((sum, fund) => sum + (fund.currentValue || 0), 0);
      const fundsInvested = updatedFunds.reduce((sum, fund) => sum + fund.totalInvested, 0);

      const totalInvested = stocksInvested + metalsInvested + fundsInvested;
      const currentValue = stocksTotal + metalsTotal + fundsTotal;
      const gainLoss = currentValue - totalInvested;
      const gainLossPercentage = totalInvested > 0 ? (gainLoss / totalInvested) * 100 : 0;

      setPortfolio({
        stocks: updatedStocks,
        preciousMetals: updatedMetals,
        funds: updatedFunds,
        totalInvested,
        currentValue,
        gainLoss,
        gainLossPercentage
      });

    } catch (error) {
      console.error('Error loading portfolio data:', error);
    } finally {
      setLoading(false);
    }
  };

  const addStock = async (stockData: Omit<Stock, 'id'>) => {
    if (!user) return null;
    const newStock = storageService.addStock(user.id, stockData);
    await loadPortfolioData();
    return newStock;
  };

  const updateStock = async (stockId: string, updates: Partial<Stock>) => {
    if (!user) return null;
    const updated = storageService.updateStock(user.id, stockId, updates);
    if (updated) {
      await loadPortfolioData();
    }
    return updated;
  };

  const deleteStock = async (stockId: string) => {
    if (!user) return false;
    const deleted = storageService.deleteStock(user.id, stockId);
    if (deleted) {
      await loadPortfolioData();
    }
    return deleted;
  };

  const addPreciousMetal = async (metalData: Omit<PreciousMetal, 'id'>) => {
    if (!user) return null;
    const newMetal = storageService.addPreciousMetal(user.id, metalData);
    await loadPortfolioData();
    return newMetal;
  };

  const updatePreciousMetal = async (metalId: string, updates: Partial<PreciousMetal>) => {
    if (!user) return null;
    const updated = storageService.updatePreciousMetal(user.id, metalId, updates);
    if (updated) {
      await loadPortfolioData();
    }
    return updated;
  };

  const deletePreciousMetal = async (metalId: string) => {
    if (!user) return false;
    const deleted = storageService.deletePreciousMetal(user.id, metalId);
    if (deleted) {
      await loadPortfolioData();
    }
    return deleted;
  };

  const addFund = async (fundData: Omit<Fund, 'id'>) => {
    if (!user) return null;
    const newFund = storageService.addFund(user.id, fundData);
    await loadPortfolioData();
    return newFund;
  };

  const updateFund = async (fundId: string, updates: Partial<Fund>) => {
    if (!user) return null;
    const updated = storageService.updateFund(user.id, fundId, updates);
    if (updated) {
      await loadPortfolioData();
    }
    return updated;
  };

  const deleteFund = async (fundId: string) => {
    if (!user) return false;
    const deleted = storageService.deleteFund(user.id, fundId);
    if (deleted) {
      await loadPortfolioData();
    }
    return deleted;
  };

  const refreshPrices = async () => {
    await loadPortfolioData();
  };

  return {
    portfolio,
    stocks,
    preciousMetals,
    funds,
    loading,
    addStock,
    updateStock,
    deleteStock,
    addPreciousMetal,
    updatePreciousMetal,
    deletePreciousMetal,
    addFund,
    updateFund,
    deleteFund,
    refreshPrices
  };
}