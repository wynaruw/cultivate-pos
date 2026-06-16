import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Expense } from '../db/db';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Receipt,
  Calendar,
  Filter
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../components/ui/dialog';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../components/ui/select';
import { Card, CardContent } from '../components/ui/card';
import { format } from 'date-fns';

const Expenses: React.FC = () => {
  const { t, isRTL } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const [formData, setFormData] = useState<Partial<Expense>>({
    description: '',
    amount: 0,
    date: new Date(),
    category: 'other'
  });

  const expenses = useLiveQuery(
    async () => {
      let collection = db.expenses.toCollection();
      if (searchTerm) {
        return db.expenses
          .filter(e => e.description.toLowerCase().includes(searchTerm.toLowerCase()))
          .toArray();
      }
      let results = await collection.reverse().sortBy('date');
      if (categoryFilter !== 'all') {
        results = results.filter(e => e.category === categoryFilter);
      }
      return results;
    },
    [searchTerm, categoryFilter]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingExpense) {
        await db.expenses.update(editingExpense.id!, formData);
        toast.success(t('save_success'));
      } else {
        await db.expenses.add(formData as Expense);
        toast.success(t('save_success'));
      }
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      toast.error(t('error_saving'));
    }
  };

  const resetForm = () => {
    setFormData({
      description: '',
      amount: 0,
      date: new Date(),
      category: 'other'
    });
    setEditingExpense(null);
  };

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setFormData(expense);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm(t('confirm_delete'))) {
      await db.expenses.delete(id);
      toast.success(t('delete_success'));
    }
  };

  const totalExpenses = expenses?.reduce((sum, e) => sum + e.amount, 0) || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Receipt className="text-primary" />
          {t('expenses')}
        </h2>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-muted-foreground">{t('total_expenses')}</p>
            <p className="text-xl font-bold text-destructive">{totalExpenses.toFixed(2)} MAD</p>
          </div>
          <Button onClick={() => { resetForm(); setIsDialogOpen(true); }} className="gap-2">
            <Plus className="w-4 h-4" />
            {t('add_expense')}
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder={t('search')}
                className={isRTL ? "pr-10" : "pl-10"}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="w-full md:w-48">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder={t('category')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('all')}</SelectItem>
                  <SelectItem value="rent">{t('rent')}</SelectItem>
                  <SelectItem value="electricity">{t('electricity')}</SelectItem>
                  <SelectItem value="wages">{t('wages')}</SelectItem>
                  <SelectItem value="transportation">{t('transportation')}</SelectItem>
                  <SelectItem value="other">{t('other')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="bg-card border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className={isRTL ? "text-right" : "text-left"}>{t('date')}</TableHead>
              <TableHead className={isRTL ? "text-right" : "text-left"}>{t('description')}</TableHead>
              <TableHead className={isRTL ? "text-right" : "text-left"}>{t('category')}</TableHead>
              <TableHead className={isRTL ? "text-right" : "text-left"}>{t('amount')}</TableHead>
              <TableHead className={isRTL ? "text-right" : "text-left"}>{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenses?.map((expense) => (
              <TableRow key={expense.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3 h-3 text-muted-foreground" />
                    {format(expense.date, 'PP')}
                  </div>
                </TableCell>
                <TableCell className="font-medium">{expense.description}</TableCell>
                <TableCell>{t(expense.category)}</TableCell>
                <TableCell className="text-destructive font-semibold">{expense.amount.toFixed(2)} MAD</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(expense)}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(expense.id!)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {expenses?.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  {t('no_expenses_found')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingExpense ? t('edit_expense') : t('add_expense')}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('description')}</label>
                <Input
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('amount')}</label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('date')}</label>
                <Input
                  type="date"
                  required
                  value={formData.date ? format(formData.date, 'yyyy-MM-dd') : ''}
                  onChange={(e) => setFormData({ ...formData, date: new Date(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('category')}</label>
                <Select
                  value={formData.category}
                  onValueChange={(val) => setFormData({ ...formData, category: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rent">{t('rent')}</SelectItem>
                    <SelectItem value="electricity">{t('electricity')}</SelectItem>
                    <SelectItem value="wages">{t('wages')}</SelectItem>
                    <SelectItem value="transportation">{t('transportation')}</SelectItem>
                    <SelectItem value="other">{t('other')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                {t('cancel')}
              </Button>
              <Button type="submit">{t('save')}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Expenses;
