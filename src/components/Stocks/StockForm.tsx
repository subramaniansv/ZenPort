import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Slider } from '../ui/slider';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Stock } from '../../types';
import { Plus, Edit } from 'lucide-react';

interface StockFormProps {
  stock?: Stock;
  onSubmit: (stockData: Omit<Stock, 'id'>) => void;
  trigger?: React.ReactNode;
}

export function StockForm({ stock, onSubmit, trigger }: StockFormProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    ticker: stock?.ticker || '',
    quantity: stock?.quantity || 0,
    buyPrice: stock?.buyPrice || 0,
    buyDate: stock?.buyDate || new Date().toISOString().split('T')[0],
    convictionLevel: stock?.convictionLevel || 5,
    investmentThesis: stock?.investmentThesis || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setOpen(false);
    if (!stock) {
      setFormData({
        ticker: '',
        quantity: 0,
        buyPrice: 0,
        buyDate: new Date().toISOString().split('T')[0],
        convictionLevel: 5,
        investmentThesis: ''
      });
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const defaultTrigger = (
    <Button size="sm">
      {stock ? <Edit className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
      {stock ? 'Edit Stock' : 'Add Stock'}
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{stock ? 'Edit Stock' : 'Add New Stock'}</DialogTitle>
          <DialogDescription>
            {stock ? 'Update your stock details' : 'Enter the details of the stock you want to add'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ticker">Stock Ticker</Label>
            <Input
              id="ticker"
              placeholder="e.g., AAPL, GOOGL, RELIANCE"
              value={formData.ticker}
              onChange={(e) => handleChange('ticker', e.target.value.toUpperCase())}
              required
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                min="0"
                step="1"
                placeholder="0"
                value={formData.quantity || ''}
                onChange={(e) => handleChange('quantity', parseInt(e.target.value) || 0)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="buyPrice">Buy Price</Label>
              <Input
                id="buyPrice"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={formData.buyPrice || ''}
                onChange={(e) => handleChange('buyPrice', parseFloat(e.target.value) || 0)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="buyDate">Buy Date</Label>
            <Input
              id="buyDate"
              type="date"
              value={formData.buyDate}
              onChange={(e) => handleChange('buyDate', e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="conviction">Conviction Level: {formData.convictionLevel}/10</Label>
            <Slider
              value={[formData.convictionLevel]}
              onValueChange={(value) => handleChange('convictionLevel', value[0])}
              max={10}
              min={1}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>Low</span>
              <span>High</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="thesis">Investment Thesis</Label>
            <Textarea
              id="thesis"
              placeholder="Why did you invest in this stock?"
              value={formData.investmentThesis}
              onChange={(e) => handleChange('investmentThesis', e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {stock ? 'Update' : 'Add'} Stock
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}