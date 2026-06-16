import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Product } from '../db/db';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  AlertTriangle,
  Package,
  Filter,
  ArrowUpDown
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
  SelectValue,
} from '../components/ui/select';
import { Card, CardContent } from '../components/ui/card';

const Products: React.FC = () => {
  const { t, language, isRTL } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    nameEn: '',
    category: 'vegetables',
    unit: 'kg',
    buyingPrice: 0,
    sellingPrice: 0,
    stock: 0,
    supplier: '',
    barcode: '',
    lowStockThreshold: 5
  });

  const products = useLiveQuery(
    async () => {
      let collection = db.products.toCollection();
      
      if (searchTerm) {
        const lowerSearch = searchTerm.toLowerCase();
        return db.products
          .filter(p => 
            p.name.toLowerCase().includes(lowerSearch) || 
            p.nameEn.toLowerCase().includes(lowerSearch) ||
            p.barcode?.toLowerCase().includes(lowerSearch) ||
            false
          )
          .toArray();
      }

      let results = await collection.reverse().toArray();

      if (categoryFilter !== 'all') {
        results = results.filter(p => p.category === categoryFilter);
      }

      return results;
    },
    [searchTerm, categoryFilter]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await db.products.update(editingProduct.id!, formData);
        toast.success(t('save_success'));
      } else {
        await db.products.add({
          ...formData as Product,
          createdAt: new Date()
        });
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
      name: '',
      nameEn: '',
      category: 'vegetables',
      unit: 'kg',
      buyingPrice: 0,
      sellingPrice: 0,
      stock: 0,
      supplier: '',
      barcode: '',
      lowStockThreshold: 5
    });
    setEditingProduct(null);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData(product);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm(t('confirm_delete'))) {
      await db.products.delete(id);
      toast.success(t('delete_success'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Package className="text-primary" />
          {t('products')}
        </h2>
        <Button onClick={() => { resetForm(); setIsDialogOpen(true); }} className="gap-2">
          <Plus className="w-4 h-4" />
          {t('add_product')}
        </Button>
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
                  <SelectItem value="all">{t('all_categories')}</SelectItem>
                  <SelectItem value="vegetables">{t('vegetables')}</SelectItem>
                  <SelectItem value="fruits">{t('fruits')}</SelectItem>
                  <SelectItem value="herbs">{t('herbs')}</SelectItem>
                  <SelectItem value="others">{t('others')}</SelectItem>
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
              <TableHead className={isRTL ? "text-right" : "text-left"}>{t('name_ar')}</TableHead>
              <TableHead className={isRTL ? "text-right" : "text-left"}>{t('category')}</TableHead>
              <TableHead className={isRTL ? "text-right" : "text-left"}>{t('stock')}</TableHead>
              <TableHead className={isRTL ? "text-right" : "text-left"}>{t('selling_price')}</TableHead>
              <TableHead className={isRTL ? "text-right" : "text-left"}>{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products?.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="font-medium">
                  <div>
                    <div className="text-base">{language === 'ar' ? product.name : product.nameEn}</div>
                    <div className="text-xs text-muted-foreground">{product.barcode}</div>
                  </div>
                </TableCell>
                <TableCell>{t(product.category)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className={product.stock <= product.lowStockThreshold ? "text-destructive font-bold" : ""}>
                      {product.stock} {t(product.unit)}
                    </span>
                    {product.stock <= product.lowStockThreshold && (
                      <AlertTriangle className="w-4 h-4 text-destructive" />
                    )}
                  </div>
                </TableCell>
                <TableCell>{product.sellingPrice} MAD</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(product)}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(product.id!)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {products?.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  {t('no_products_found')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{editingProduct ? t('edit_product') : t('add_product')}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('name_ar')}</label>
                <Input
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('name_en')}</label>
                <Input
                  required
                  value={formData.nameEn}
                  onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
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
                    <SelectItem value="vegetables">{t('vegetables')}</SelectItem>
                    <SelectItem value="fruits">{t('fruits')}</SelectItem>
                    <SelectItem value="herbs">{t('herbs')}</SelectItem>
                    <SelectItem value="others">{t('others')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('unit')}</label>
                <Select
                  value={formData.unit}
                  onValueChange={(val) => setFormData({ ...formData, unit: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">{t('kg')}</SelectItem>
                    <SelectItem value="piece">{t('piece')}</SelectItem>
                    <SelectItem value="bunch">{t('bunch')}</SelectItem>
                    <SelectItem value="box">{t('box')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('buying_price')}</label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  value={formData.buyingPrice}
                  onChange={(e) => setFormData({ ...formData, buyingPrice: parseFloat(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('selling_price')}</label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  value={formData.sellingPrice}
                  onChange={(e) => setFormData({ ...formData, sellingPrice: parseFloat(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('stock')}</label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: parseFloat(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('barcode')}</label>
                <Input
                  value={formData.barcode}
                  onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                />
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

export default Products;
