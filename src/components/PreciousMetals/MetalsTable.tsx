import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';
import { MetalForm } from './MetalForm';
import { PreciousMetal } from '../../types';
import { Trash2, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';

interface MetalsTableProps {
  metals: PreciousMetal[];
  onAdd: (metalData: Omit<PreciousMetal, 'id'>) => void;
  onUpdate: (metalId: string, updates: Partial<PreciousMetal>) => void;
  onDelete: (metalId: string) => void;
  onRefresh: () => void;
  loading?: boolean;
}

export function MetalsTable({ metals, onAdd, onUpdate, onDelete, onRefresh, loading }: MetalsTableProps) {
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

  const getMetalIcon = (type: string) => {
    return type === 'gold' ? '🥇' : '🥈';
  };

  const totalInvested = metals.reduce((sum, metal) => sum + metal.totalCost, 0);
  const totalCurrentValue = metals.reduce((sum, metal) => sum + (metal.currentValue || 0), 0);
  const totalGainLoss = totalCurrentValue - totalInvested;
  const totalGainLossPercentage = totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
          <div>
            <CardTitle>Precious Metals Portfolio</CardTitle>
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
            <MetalForm onSubmit={onAdd} />
          </div>
        </CardHeader>
        <CardContent>
          {metals.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">No precious metals in your portfolio yet</p>
              <MetalForm onSubmit={onAdd} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Metal</TableHead>
                    <TableHead>Quantity (g)</TableHead>
                    <TableHead>Avg Buy Price</TableHead>
                    <TableHead>Current Price</TableHead>
                    <TableHead>Total Cost</TableHead>
                    <TableHead>Current Value</TableHead>
                    <TableHead>Gain/Loss</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {metals.map((metal) => {
                    const isPositive = (metal.gainLoss || 0) >= 0;
                    return (
                      <TableRow key={metal.id}>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span className="text-lg">{getMetalIcon(metal.type)}</span>
                            <Badge variant="outline" className="capitalize">
                              {metal.type}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>{metal.quantity.toFixed(2)}</TableCell>
                        <TableCell>{formatCurrency(metal.avgBuyPrice)}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <span>{formatCurrency(metal.currentPrice || 0)}</span>
                            {isPositive ? (
                              <TrendingUp className="w-4 h-4 text-green-600" />
                            ) : (
                              <TrendingDown className="w-4 h-4 text-red-600" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{formatCurrency(metal.totalCost)}</TableCell>
                        <TableCell>{formatCurrency(metal.currentValue || 0)}</TableCell>
                        <TableCell>
                          <div className={isPositive ? 'text-green-600' : 'text-red-600'}>
                            <div>{formatCurrency(metal.gainLoss || 0)}</div>
                            <div className="text-sm">
                              {formatPercentage(metal.gainLossPercentage || 0)}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <MetalForm
                              metal={metal}
                              onSubmit={(updates) => onUpdate(metal.id, updates)}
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
                                  <AlertDialogTitle>Delete Precious Metal</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete this {metal.type} holding from your portfolio?
                                    This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => onDelete(metal.id)}>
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

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🥇</span>
              <div>
                <p className="text-sm text-gray-600">Gold Holdings</p>
                <p className="text-xl">
                  {metals.filter(m => m.type === 'gold').reduce((sum, m) => sum + m.quantity, 0).toFixed(2)}g
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🥈</span>
              <div>
                <p className="text-sm text-gray-600">Silver Holdings</p>
                <p className="text-xl">
                  {metals.filter(m => m.type === 'silver').reduce((sum, m) => sum + m.quantity, 0).toFixed(2)}g
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">💰</span>
              <div>
                <p className="text-sm text-gray-600">Total Value</p>
                <p className="text-xl">{formatCurrency(totalCurrentValue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}