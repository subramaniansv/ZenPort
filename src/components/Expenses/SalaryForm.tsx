import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Salary } from '../../types';
import { Plus, Edit, DollarSign } from 'lucide-react';

interface SalaryFormProps {
  salary?: Salary;
  onSubmit: (salaryData: Omit<Salary, 'id'>) => void;
  trigger?: React.ReactNode;
}

export const SalaryForm = React.forwardRef<HTMLButtonElement, SalaryFormProps>(
  ({ salary, onSubmit, trigger }, ref) => {
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState({
      month: salary?.month || new Date().toISOString().substring(0, 7), // YYYY-MM
      amount: salary?.amount || 0,
      date: salary?.date || new Date().toISOString().split('T')[0]
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      
      if (!formData.month || !formData.date || formData.amount <= 0) {
        return;
      }

      onSubmit(formData);
      setOpen(false);
      
      if (!salary) {
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        setFormData({
          month: nextMonth.toISOString().substring(0, 7),
          amount: 0,
          date: new Date().toISOString().split('T')[0]
        });
      }
    };

    const defaultTrigger = (
      <Button ref={ref} size="sm">
        {salary ? <Edit className="w-4 h-4 mr-2" /> : <DollarSign className="w-4 h-4 mr-2" />}
        {salary ? 'Edit Salary' : 'Add Salary'}
      </Button>
    );

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          {trigger || defaultTrigger}
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{salary ? 'Edit Salary' : 'Add Salary Record'}</DialogTitle>
            <DialogDescription>
              {salary ? 'Update your salary details' : 'Record your salary for the month'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="month">Month</Label>
              <Input
                id="month"
                type="month"
                value={formData.month}
                onChange={(e) => setFormData(prev => ({ ...prev, month: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Salary Amount (₹)</Label>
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

            <div className="space-y-2">
              <Label htmlFor="date">Date Received</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                required
              />
            </div>

            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {salary ? 'Update' : 'Add'} Salary
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    );
  }
);

SalaryForm.displayName = 'SalaryForm';