import React, { useState, useEffect, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Product, type Customer, type SaleItem } from '../db/db';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  User, 
  CreditCard, 
  Banknote,
  Printer,
  X,
  PlusCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../components/ui/select';
import { useReactToPrint } from 'react-to-print';
import Receipt from '../components/Receipt';

const POS: React.FC = () => {
  const { t, language, isRTL } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'credit'>('cash');
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [lastSaleId, setLastSaleId] = useState<number | null>(null);

  const receiptRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: receiptRef,
  });

  const products = useLiveQuery(
    async () => {
      if (searchTerm.length < 2) return [];
      const lowerSearch = searchTerm.toLowerCase();
      return db.products
        .filter(p => 
          p.name.toLowerCase().includes(lowerSearch) || 
          p.nameEn.toLowerCase().includes(lowerSearch) ||
          p.barcode === searchTerm
        )
        .limit(10)
        .toArray();
    },
    [searchTerm]
  );

  const customers = useLiveQuery(() => db.customers.toArray());

  const addToCart = (product: Product) => {
    const existingItem = cart.find(item => item.productId === product.id);
    if (existingItem) {
      updateQuantity(product.id!, existingItem.quantity + 1);
    } else {
      setCart([...cart, {
        productId: product.id!,
        name: product.name,
        nameEn: product.nameEn,
        quantity: 1,
        unitPrice: product.sellingPrice,
        total: product.sellingPrice
      }]);
    }
    setSearchTerm('');
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(cart.map(item => 
      item.productId === productId 
        ? { ...item, quantity, total: quantity * item.unitPrice } 
        : item
    ));
  };

  const removeFromCart = (productId: number) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
  const total = Math.max(0, subtotal - discount);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error(t('cart_empty'));
      return;
    }

    if (paymentMethod === 'credit' && !selectedCustomer) {
      toast.error(t('select_customer_for_credit'));
      return;
    }

    try {
      const saleId = await db.transaction('rw', [db.sales, db.products, db.customers], async () => {
        // 1. Create Sale Record
        const id = await db.sales.add({
          customerId: selectedCustomer?.id,
          customerName: selectedCustomer?.name || 'Walk-in Customer',
          items: cart,
          subtotal,
          discount,
          total,
          paymentMethod,
          createdAt: new Date()
        });

        // 2. Reduce Stock
        for (const item of cart) {
          const product = await db.products.get(item.productId);
          if (product) {
            await db.products.update(item.productId, {
              stock: product.stock - item.quantity
            });
          }
        }

        // 3. Update Customer Credit if applicable
        if (paymentMethod === 'credit' && selectedCustomer) {
          await db.customers.update(selectedCustomer.id!, {
            creditBalance: (selectedCustomer.creditBalance || 0) + total
          });
        }

        return id;
      });

      setLastSaleId(saleId);
      toast.success(t('sale_completed'));
      setIsReceiptOpen(true);
      
      // Reset POS
      setCart([]);
      setDiscount(0);
      setSelectedCustomer(null);
      setPaymentMethod('cash');
    } catch (error) {
      toast.error(t('checkout_failed'));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-140px)]">
      {/* Left side: Search and Products */}
      <div className="lg:col-span-2 flex flex-col gap-4 overflow-hidden">
        <Card className="flex-shrink-0">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                placeholder={t('search_by_name_or_barcode')}
                className={isRTL ? "pr-10 text-lg py-6" : "pl-10 text-lg py-6"}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
              />
              {searchTerm && products && products.length > 0 && (
                <div className="absolute top-full left-0 right-0 bg-popover border rounded-lg shadow-xl z-50 mt-1 max-h-96 overflow-auto">
                  {products.map(product => (
                    <button
                      key={product.id}
                      className="w-full text-start p-4 hover:bg-accent border-b last:border-0 flex justify-between items-center"
                      onClick={() => addToCart(product)}
                    >
                      <div>
                        <div className="font-bold">{language === 'ar' ? product.name : product.nameEn}</div>
                        <div className="text-sm text-muted-foreground">{product.category} | {product.barcode}</div>
                      </div>
                      <div className="text-lg font-bold text-primary">
                        {product.sellingPrice} MAD / {t(product.unit)}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="flex-1 overflow-hidden flex flex-col">
          <CardHeader className="py-3 px-4 border-b">
            <CardTitle className="text-lg flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              {t('cart')} ({cart.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto p-0">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-2">
                <ShoppingCart className="w-12 h-12 opacity-20" />
                <p>{t('cart_empty')}</p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-muted/50 sticky top-0">
                  <tr className="text-xs uppercase text-muted-foreground">
                    <th className="px-4 py-2 text-start font-medium">{t('items')}</th>
                    <th className="px-4 py-2 text-center font-medium w-32">{t('quantity')}</th>
                    <th className="px-4 py-2 text-center font-medium">{t('unit_price')}</th>
                    <th className="px-4 py-2 text-end font-medium">{t('total')}</th>
                    <th className="px-4 py-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {cart.map(item => (
                    <tr key={item.productId} className="hover:bg-accent/30">
                      <td className="px-4 py-3">
                        <div className="font-medium">{language === 'ar' ? item.name : item.nameEn}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <Button 
                            variant="outline" 
                            size="icon" 
                            className="h-8 w-8"
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          >
                            <Minus className="w-3 h-3" />
                          </Button>
                          <input 
                            type="number" 
                            className="w-12 text-center bg-transparent border-b focus:outline-none"
                            value={item.quantity}
                            onChange={(e) => updateQuantity(item.productId, parseFloat(e.target.value) || 0)}
                          />
                          <Button 
                            variant="outline" 
                            size="icon" 
                            className="h-8 w-8"
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">{item.unitPrice}</td>
                      <td className="px-4 py-3 text-end font-bold">{item.total.toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-destructive h-8 w-8"
                          onClick={() => removeFromCart(item.productId)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Right side: Payment and Checkout */}
      <div className="flex flex-col gap-4">
        <Card className="flex-shrink-0">
          <CardHeader className="py-3 px-4 border-b">
            <CardTitle className="text-lg flex items-center gap-2">
              <User className="w-5 h-5" />
              {t('customer')}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            <Select 
              value={selectedCustomer?.id?.toString() || 'walk-in'} 
              onValueChange={(val) => {
                if (val === 'walk-in') setSelectedCustomer(null);
                else {
                  const cust = customers?.find(c => c.id?.toString() === val);
                  if (cust) setSelectedCustomer(cust);
                }
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder={t('select_customer')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="walk-in">{t('walk_in_customer')}</SelectItem>
                {customers?.map(customer => (
                  <SelectItem key={customer.id} value={customer.id!.toString()}>
                    {customer.name} ({customer.phone})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedCustomer && (
              <div className="bg-primary/5 p-3 rounded-lg text-sm">
                <p className="font-bold">{selectedCustomer.name}</p>
                <p className="text-muted-foreground">{selectedCustomer.phone}</p>
                <p className="mt-1 text-destructive font-bold">{t('credit_balance')}: {selectedCustomer.creditBalance} MAD</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="flex-1 flex flex-col">
          <CardHeader className="py-3 px-4 border-b">
            <CardTitle className="text-lg flex items-center gap-2">
              <Banknote className="w-5 h-5" />
              {t('summary')}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-6 flex flex-col">
            <div className="space-y-4 flex-1">
              <div className="flex justify-between text-lg">
                <span className="text-muted-foreground">{t('subtotal')}</span>
                <span className="font-medium">{subtotal.toFixed(2)} MAD</span>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground">{t('discount')}</label>
                <div className="flex gap-2">
                  <Input 
                    type="number" 
                    value={discount} 
                    onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)} 
                    className="text-lg h-12"
                  />
                </div>
              </div>

              <div className="pt-4 border-t mt-auto">
                <div className="flex justify-between items-end">
                  <span className="text-xl font-bold">{t('total')}</span>
                  <span className="text-4xl font-black text-primary">{total.toFixed(2)} MAD</span>
                </div>
              </div>

              <div className="space-y-3 mt-6">
                <label className="text-sm text-muted-foreground">{t('payment_method')}</label>
                <div className="grid grid-cols-3 gap-2">
                  <Button 
                    variant={paymentMethod === 'cash' ? 'default' : 'outline'}
                    className="flex-col h-16 gap-1"
                    onClick={() => setPaymentMethod('cash')}
                  >
                    <Banknote className="w-5 h-5" />
                    <span className="text-xs">{t('cash')}</span>
                  </Button>
                  <Button 
                    variant={paymentMethod === 'card' ? 'default' : 'outline'}
                    className="flex-col h-16 gap-1"
                    onClick={() => setPaymentMethod('card')}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span className="text-xs">{t('card')}</span>
                  </Button>
                  <Button 
                    variant={paymentMethod === 'credit' ? 'default' : 'outline'}
                    className="flex-col h-16 gap-1"
                    onClick={() => setPaymentMethod('credit')}
                  >
                    <PlusCircle className="w-5 h-5" />
                    <span className="text-xs">{t('credit')}</span>
                  </Button>
                </div>
              </div>
            </div>

            <Button 
              className="w-full h-16 text-xl font-bold mt-6 shadow-lg shadow-primary/20"
              onClick={handleCheckout}
              disabled={cart.length === 0}
            >
              {t('checkout')}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Hidden Receipt Component for Printing */}
      <div className="hidden">
        <Receipt ref={receiptRef} saleId={lastSaleId} />
      </div>

      {/* Receipt Preview Dialog */}
      {isReceiptOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md max-h-[90vh] flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between py-4 border-b">
              <CardTitle>{t('receipt_preview')}</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setIsReceiptOpen(false)}>
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent className="flex-1 overflow-auto p-4 bg-white text-black">
              <Receipt ref={receiptRef} saleId={lastSaleId} />
            </CardContent>
            <div className="p-4 border-t flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setIsReceiptOpen(false)}>
                {t('close')}
              </Button>
              <Button className="flex-1 gap-2" onClick={() => { handlePrint(); setIsReceiptOpen(false); }}>
                <Printer className="w-4 h-4" />
                {t('print')}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default POS;
