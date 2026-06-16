import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingCart, 
  Package, 
  Users,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { format, startOfDay, endOfDay, subDays } from 'date-fns';

const Dashboard: React.FC = () => {
  const { t, language, isRTL } = useLanguage();

  const stats = useLiveQuery(async () => {
    const today = new Date();
    const todayStart = startOfDay(today);
    const todayEnd = endOfDay(today);

    const salesToday = await db.sales
      .where('createdAt')
      .between(todayStart, todayEnd)
      .toArray();

    const allSales = await db.sales.toArray();
    const allExpenses = await db.expenses.toArray();
    const allProducts = await db.products.toArray();
    const allCustomers = await db.customers.toArray();

    const totalSalesValue = allSales.reduce((sum, s) => sum + s.total, 0);
    const totalExpensesValue = allExpenses.reduce((sum, e) => sum + e.amount, 0);
    const todaySalesValue = salesToday.reduce((sum, s) => sum + s.total, 0);

    // Calculate COGS (approximate based on current buying price)
    // In a real app, you'd store the buying price at the time of sale
    let totalCogs = 0;
    for (const sale of allSales) {
      for (const item of sale.items) {
        const product = allProducts.find(p => p.id === item.productId);
        if (product) {
          totalCogs += item.quantity * product.buyingPrice;
        }
      }
    }

    const netProfit = totalSalesValue - totalCogs - totalExpensesValue;

    // Best Sellers Chart Data
    const productSalesMap: Record<number, { name: string, nameEn: string, qty: number }> = {};
    allSales.forEach(sale => {
      sale.items.forEach(item => {
        if (!productSalesMap[item.productId]) {
          productSalesMap[item.productId] = { name: item.name, nameEn: item.nameEn, qty: 0 };
        }
        productSalesMap[item.productId].qty += item.quantity;
      });
    });

    const bestSellers = Object.values(productSalesMap)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5)
      .map(item => ({
        name: language === 'ar' ? item.name : item.nameEn,
        quantity: item.qty
      }));

    // Low stock products
    const lowStockCount = allProducts.filter(p => p.stock <= p.lowStockThreshold).length;

    return {
      todaySales: todaySalesValue,
      totalSales: totalSalesValue,
      totalExpenses: totalExpensesValue,
      netProfit,
      totalCustomers: allCustomers.length,
      totalProducts: allProducts.length,
      lowStockCount,
      bestSellers
    };
  }, [language]);

  if (!stats) return null;

  const summaryCards = [
    {
      title: t('today_sales'),
      value: `${stats.todaySales.toFixed(2)} MAD`,
      icon: DollarSign,
      color: 'text-green-600',
      bg: 'bg-green-100'
    },
    {
      title: t('total_sales'),
      value: `${stats.totalSales.toFixed(2)} MAD`,
      icon: TrendingUp,
      color: 'text-blue-600',
      bg: 'bg-blue-100'
    },
    {
      title: t('total_expenses'),
      value: `${stats.totalExpenses.toFixed(2)} MAD`,
      icon: TrendingDown,
      color: 'text-red-600',
      bg: 'bg-red-100'
    },
    {
      title: t('net_profit'),
      value: `${stats.netProfit.toFixed(2)} MAD`,
      icon: DollarSign,
      color: 'text-primary',
      bg: 'bg-primary/10'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card, i) => (
          <Card key={i} className="border-none shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                  <p className={`text-2xl font-bold mt-1 ${card.color}`}>{card.value}</p>
                </div>
                <div className={`${card.bg} p-3 rounded-xl`}>
                  <card.icon className={`w-6 h-6 ${card.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              {t('best_sellers')}
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.bestSellers} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  width={100} 
                  tick={{ fontSize: 12 }}
                  orientation={isRTL ? 'right' : 'left'}
                />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="quantity" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]}>
                  {stats.bestSellers.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={`hsl(var(--primary) / ${1 - index * 0.15})`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-destructive" />
              {t('low_stock_alerts')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-destructive/10 rounded-xl">
                <div>
                  <p className="text-sm font-medium text-destructive">{t('products_need_restock')}</p>
                  <p className="text-3xl font-black text-destructive">{stats.lowStockCount}</p>
                </div>
                <Package className="w-10 h-10 text-destructive opacity-20" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t('total_products')}</span>
                  <span className="font-bold">{stats.totalProducts}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t('total_customers')}</span>
                  <span className="font-bold">{stats.totalCustomers}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
