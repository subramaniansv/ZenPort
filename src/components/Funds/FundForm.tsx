import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Fund } from '../../types';
import { Plus, Edit } from 'lucide-react';

interface FundFormProps {
  fund?: Fund;
  onSubmit: (fundData: Omit<Fund, 'id'>) => void;
  trigger?: React.ReactNode;
}

export function FundForm({ fund, onSubmit, trigger }: FundFormProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: fund?.name || '',
    type: fund?.type || 'mutual_fund' as 'mutual_fund' | 'etf' | 'cash',
    units: fund?.units || 0,
    avgPrice: fund?.avgPrice || 0,
    totalInvested: fund?.totalInvested || 0
  });

  // Auto-calculate total invested when units or price changes
  const updateTotalInvested = (units: number, price: number) => {
    const total = units * price;
    setFormData(prev => ({
      ...prev,
      units,
      avgPrice: price,
      totalInvested: total
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setOpen(false);
    if (!fund) {
      setFormData({
        name: '',
        type: 'mutual_fund',
        units: 0,
        avgPrice: 0,
        totalInvested: 0
      });
    }
  };

  const defaultTrigger = (
    <Button size="sm">
      {fund ? <Edit className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
      {fund ? 'Edit Fund' : 'Add Fund'}
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{fund ? 'Edit Fund' : 'Add New Fund'}</DialogTitle>
          <DialogDescription>
            {fund ? 'Update your fund details' : 'Enter your mutual fund, ETF, or cash fund details'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Fund Name</Label>
            <Input
              id="name"
              placeholder="e.g., HDFC Top 100 Fund, SBI BlueChip Fund"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Fund Type</Label>
            <Select 
              value={formData.type} 
              onValueChange={(value: 'mutual_fund' | 'etf' | 'cash') => 
                setFormData(prev => ({ ...prev, type: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select fund type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mutual_fund">Mutual Fund</SelectItem>
                <SelectItem value="etf">ETF</SelectItem>
                <SelectItem value="cash">Cash Fund</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.type === 'cash' ? (
            <div className="space-y-2">
              <Label htmlFor="cashAmount">Cash Amount</Label>
              <Input
                id="cashAmount"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={formData.totalInvested || ''}
                onChange={(e) => {
                  const amount = parseFloat(e.target.value) || 0;
                  setFormData(prev => ({
                    ...prev,
                    units: amount,
                    avgPrice: 1,
                    totalInvested: amount
                  }));
                }}
                required
              />
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="units">Units</Label>
                <Input
                  id="units"
                  type="number"
                  min="0"
                  step="0.001"
                  placeholder="0.000"
                  value={formData.units || ''}
                  onChange={(e) => updateTotalInvested(parseFloat(e.target.value) || 0, formData.avgPrice)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="avgPrice">Average NAV/Price</Label>
                <Input
                  id="avgPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.avgPrice || ''}
                  onChange={(e) => updateTotalInvested(formData.units, parseFloat(e.target.value) || 0)}
                  required
                />
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label htmlFor="totalInvested">Total Invested</Label>
            <Input
              id="totalInvested"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={formData.totalInvested || ''}
              onChange={(e) => {
                const total = parseFloat(e.target.value) || 0;
                if (formData.type === 'cash') {
                  setFormData(prev => ({
                    ...prev,
                    units: total,
                    avgPrice: 1,
                    totalInvested: total
                  }));
                } else {
                  const avgPrice = formData.units > 0 ? total / formData.units : 0;
                  setFormData(prev => ({
                    ...prev,
                    avgPrice,
                    totalInvested: total
                  }));
                }
              }}
              required
            />
            <p className="text-xs text-gray-500">
              {formData.type === 'cash' 
                ? 'Enter the cash amount' 
                : 'Auto-calculated based on units × NAV/price, or enter directly'
              }
            </p>
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {fund ? 'Update' : 'Add'} Fund
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}