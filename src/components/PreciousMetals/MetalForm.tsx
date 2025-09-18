import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { PreciousMetal } from '../../types';
import { Plus, Edit } from 'lucide-react';

interface MetalFormProps {
  metal?: PreciousMetal;
  onSubmit: (metalData: Omit<PreciousMetal, 'id'>) => void;
  trigger?: React.ReactNode;
}

export function MetalForm({ metal, onSubmit, trigger }: MetalFormProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    type: metal?.type || 'gold' as 'gold' | 'silver',
    quantity: metal?.quantity || 0,
    avgBuyPrice: metal?.avgBuyPrice || 0,
    totalCost: metal?.totalCost || 0
  });

  // Auto-calculate total cost when quantity or price changes
  const updateTotalCost = (quantity: number, price: number) => {
    const total = quantity * price;
    setFormData(prev => ({
      ...prev,
      quantity,
      avgBuyPrice: price,
      totalCost: total
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setOpen(false);
    if (!metal) {
      setFormData({
        type: 'gold',
        quantity: 0,
        avgBuyPrice: 0,
        totalCost: 0
      });
    }
  };

  const defaultTrigger = (
    <Button size="sm">
      {metal ? <Edit className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
      {metal ? 'Edit Metal' : 'Add Metal'}
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{metal ? 'Edit Precious Metal' : 'Add Precious Metal'}</DialogTitle>
          <DialogDescription>
            {metal ? 'Update your precious metal holdings' : 'Enter your precious metal investment details'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="type">Metal Type</Label>
            <Select 
              value={formData.type} 
              onValueChange={(value: 'gold' | 'silver') => 
                setFormData(prev => ({ ...prev, type: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select metal type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gold">Gold</SelectItem>
                <SelectItem value="silver">Silver</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity (grams)</Label>
            <Input
              id="quantity"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={formData.quantity || ''}
              onChange={(e) => updateTotalCost(parseFloat(e.target.value) || 0, formData.avgBuyPrice)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="avgBuyPrice">Average Buy Price (per gram)</Label>
            <Input
              id="avgBuyPrice"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={formData.avgBuyPrice || ''}
              onChange={(e) => updateTotalCost(formData.quantity, parseFloat(e.target.value) || 0)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="totalCost">Total Cost</Label>
            <Input
              id="totalCost"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={formData.totalCost || ''}
              onChange={(e) => {
                const totalCost = parseFloat(e.target.value) || 0;
                const avgPrice = formData.quantity > 0 ? totalCost / formData.quantity : 0;
                setFormData(prev => ({
                  ...prev,
                  totalCost,
                  avgBuyPrice: avgPrice
                }));
              }}
              required
            />
            <p className="text-xs text-gray-500">
              Auto-calculated based on quantity × price, or enter directly
            </p>
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {metal ? 'Update' : 'Add'} Metal
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}