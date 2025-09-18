import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Expense } from '../../types';
import { Plus, Edit } from 'lucide-react';

// Define expense categories directly in the component to avoid import issues
const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Rent & Utilities',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Healthcare',
  'Education',
  'Travel',
  'Investments',
  'Others'
] as const;

interface ExpenseFormProps {
  expense?: Expense;
  onSubmit: (expenseData: Omit<Expense, 'id'>) => void;
  trigger?: React.ReactNode;
}

export const ExpenseForm = React.forwardRef<HTMLButtonElement, ExpenseFormProps>(
  ({ expense, onSubmit, trigger }, ref) => {
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState({
      date: expense?.date || new Date().toISOString().split('T')[0],
      category: expense?.category || '',
      description: expense?.description || '',
      amount: expense?.amount || 0
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      
      if (!formData.category || !formData.description || formData.amount <= 0) {
        return;
      }

      onSubmit(formData);
      setOpen(false);
      
      if (!expense) {
        setFormData({
          date: new Date().toISOString().split('T')[0],
          category: '',
          description: '',
          amount: 0
        });
      }
    };

    const defaultTrigger = (
      <Button ref={ref} size="sm">
        {expense ? <Edit className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
        {expense ? 'Edit Expense' : 'Add Expense'}
      </Button>
    );

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          {trigger || defaultTrigger}
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{expense ? 'Edit Expense' : 'Add New Expense'}</DialogTitle>
            <DialogDescription>
              {expense ? 'Update your expense details' : 'Record a new expense'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select 
                value={formData.category} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="What was this expense for?"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={2}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount (₹)</Label>
              <Input
                id="amount"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={formData.amount || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                required
              />
            </div>

            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {expense ? 'Update' : 'Add'} Expense
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    );
  }
);

ExpenseForm.displayName = 'ExpenseForm';