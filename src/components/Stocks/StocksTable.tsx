import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';
import { StockForm } from './StockForm';
import { Stock } from '../../types';
import { Trash2, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';

interface StocksTableProps {
  stocks: Stock[];
  onAdd: (stockData: Omit<Stock, 'id'>) => void;
  onUpdate: (stockId: string, updates: Partial<Stock>) => void;
  onDelete: (stockId: string) => void;
  onRefresh: () => void;
  loading?: boolean;
}

export function StocksTable({ stocks, onAdd, onUpdate, onDelete, onRefresh, loading }: StocksTableProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatPercentage = (percentage: number) => {
    return `${percentage >= 0 ? '+' : ''}${percentage.toFixed(2)}%`;
  };

  const getConvictionColor = (level: number) => {
    if (level <= 3) return 'bg-red-100 text-red-800';
    if (level <= 6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  const totalInvested = stocks.reduce((sum, stock) => sum + (stock.buyPrice * stock.quantity), 0);
  const totalCurrentValue = stocks.reduce((sum, stock) => sum + (stock.marketValue || 0), 0);
  const totalGainLoss = totalCurrentValue - totalInvested;
  const totalGainLossPercentage = totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
          <div>
            <CardTitle>Stock Portfolio</CardTitle>
            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
              <span>Total Invested: {formatCurrency(totalInvested)}</span>
              <span>Current Value: {formatCurrency(totalCurrentValue)}</span>
              <span className={totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}>
                {formatCurrency(totalGainLoss)} ({formatPercentage(totalGainLossPercentage)})
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={loading}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh Prices
            </Button>
            <StockForm onSubmit={onAdd} />
          </div>
        </CardHeader>
        <CardContent>
          {stocks.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">No stocks in your portfolio yet</p>
              <StockForm onSubmit={onAdd} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ticker</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Buy Price</TableHead>
                    <TableHead>Current Price</TableHead>
                    <TableHead>Market Value</TableHead>
                    <TableHead>Gain/Loss</TableHead>
                    <TableHead>Conviction</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stocks.map((stock) => {
                    const isPositive = (stock.gainLoss || 0) >= 0;
                    return (
                      <TableRow key={stock.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{stock.ticker}</div>
                            <div className="text-sm text-gray-500">
                              {new Date(stock.buyDate).toLocaleDateString()}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{stock.quantity}</TableCell>
                        <TableCell>{formatCurrency(stock.buyPrice)}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <span>{formatCurrency(stock.currentPrice || 0)}</span>
                            {isPositive ? (
                              <TrendingUp className="w-4 h-4 text-green-600" />
                            ) : (
                              <TrendingDown className="w-4 h-4 text-red-600" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{formatCurrency(stock.marketValue || 0)}</TableCell>
                        <TableCell>
                          <div className={isPositive ? 'text-green-600' : 'text-red-600'}>
                            <div>{formatCurrency(stock.gainLoss || 0)}</div>
                            <div className="text-sm">
                              {formatPercentage(stock.gainLossPercentage || 0)}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getConvictionColor(stock.convictionLevel)}>
                            {stock.convictionLevel}/10
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <StockForm
                              stock={stock}
                              onSubmit={(updates) => onUpdate(stock.id, updates)}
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
                                  <AlertDialogTitle>Delete Stock</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete {stock.ticker} from your portfolio?
                                    This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => onDelete(stock.id)}>
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}