import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';
import { FundForm } from './FundForm';
import { Fund } from '../../types';
import { Trash2, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';

interface FundsTableProps {
  funds: Fund[];
  onAdd: (fundData: Omit<Fund, 'id'>) => void;
  onUpdate: (fundId: string, updates: Partial<Fund>) => void;
  onDelete: (fundId: string) => void;
  onRefresh: () => void;
  loading?: boolean;
}

export function FundsTable({ funds, onAdd, onUpdate, onDelete, onRefresh, loading }: FundsTableProps) {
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

  const getFundTypeIcon = (type: string) => {
    switch (type) {
      case 'mutual_fund': return '📈';
      case 'etf': return '📊';
      case 'cash': return '💵';
      default: return '💰';
    }
  };

  const getFundTypeLabel = (type: string) => {
    switch (type) {
      case 'mutual_fund': return 'Mutual Fund';
      case 'etf': return 'ETF';
      case 'cash': return 'Cash';
      default: return 'Fund';
    }
  };

  const totalInvested = funds.reduce((sum, fund) => sum + fund.totalInvested, 0);
  const totalCurrentValue = funds.reduce((sum, fund) => sum + (fund.currentValue || 0), 0);
  const totalGainLoss = totalCurrentValue - totalInvested;
  const totalGainLossPercentage = totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;

  // Group funds by type for summary
  const fundsByType = funds.reduce((acc, fund) => {
    const type = fund.type;
    if (!acc[type]) {
      acc[type] = { count: 0, invested: 0, current: 0 };
    }
    acc[type].count++;
    acc[type].invested += fund.totalInvested;
    acc[type].current += fund.currentValue || 0;
    return acc;
  }, {} as Record<string, { count: number; invested: number; current: number }>);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
          <div>
            <CardTitle>Funds Portfolio</CardTitle>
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
              Refresh NAV
            </Button>
            <FundForm onSubmit={onAdd} />
          </div>
        </CardHeader>
        <CardContent>
          {funds.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">No funds in your portfolio yet</p>
              <FundForm onSubmit={onAdd} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fund Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Units</TableHead>
                    <TableHead>Avg NAV/Price</TableHead>
                    <TableHead>Current NAV</TableHead>
                    <TableHead>Invested</TableHead>
                    <TableHead>Current Value</TableHead>
                    <TableHead>Gain/Loss</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {funds.map((fund) => {
                    const isPositive = (fund.gainLoss || 0) >= 0;
                    return (
                      <TableRow key={fund.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{fund.name}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span className="text-lg">{getFundTypeIcon(fund.type)}</span>
                            <Badge variant="outline">
                              {getFundTypeLabel(fund.type)}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>{fund.units.toFixed(3)}</TableCell>
                        <TableCell>{formatCurrency(fund.avgPrice)}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <span>{formatCurrency(fund.currentNav || 0)}</span>
                            {fund.type !== 'cash' && (
                              isPositive ? (
                                <TrendingUp className="w-4 h-4 text-green-600" />
                              ) : (
                                <TrendingDown className="w-4 h-4 text-red-600" />
                              )
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{formatCurrency(fund.totalInvested)}</TableCell>
                        <TableCell>{formatCurrency(fund.currentValue || 0)}</TableCell>
                        <TableCell>
                          {fund.type === 'cash' ? (
                            <span className="text-gray-500">-</span>
                          ) : (
                            <div className={isPositive ? 'text-green-600' : 'text-red-600'}>
                              <div>{formatCurrency(fund.gainLoss || 0)}</div>
                              <div className="text-sm">
                                {formatPercentage(fund.gainLossPercentage || 0)}
                              </div>
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <FundForm
                              fund={fund}
                              onSubmit={(updates) => onUpdate(fund.id, updates)}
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
                                  <AlertDialogTitle>Delete Fund</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete "{fund.name}" from your portfolio?
                                    This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => onDelete(fund.id)}>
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

      {/* Summary by type */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(fundsByType).map(([type, data]) => (
          <Card key={type}>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">{getFundTypeIcon(type)}</span>
                <div>
                  <p className="text-sm text-gray-600">{getFundTypeLabel(type)}</p>
                  <p className="text-xl">{data.count} funds</p>
                  <p className="text-sm text-gray-500">{formatCurrency(data.current)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}