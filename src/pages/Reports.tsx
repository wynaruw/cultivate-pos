import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  BarChart3, 
  Download, 
  Filter, 
  Calendar as CalendarIcon,
  Search,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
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
import { format, startOfDay, endOfDay, parseISO } from 'date-fns';

const Reports: React.FC = () => {
  const { t, language, isRTL } = useLanguage();
  const [dateFrom, setDateFrom] = useState(format(subDays(new Date(), 30), 'yyyy-MM-dd'));
  const [dateTo, setDateTo] = useState(format(new Date(), 'yyyy-MM-dd'));

  function subDays(date: Date, days: number) {
    const result = new Date(date);
    result.setDate(result.getDate() - days);
    return result;
  }

  const reportData = useLiveQuery(async () => {
    const start = startOfDay(parseISO(dateFrom));
    const end = endOfDay(parseISO(dateTo));

    const sales = await db.sales
      .where('createdAt')
      .between(start, end)
      .reverse()
      .toArray();

    const expenses = await db.expenses
      .where('date')
      .between(start, end)
      .reverse()
      .toArray();

    const totalSales = sales.reduce((sum, s) => sum + s.total, 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    
    // Approximate profit
    const products = await db.products.toArray();
    let totalCogs = 0;
    sales.forEach(sale => {
      sale.items.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if (product) totalCogs += item.quantity * product.buyingPrice;
      });
    });

    const netProfit = totalSales - totalCogs - totalExpenses;

    return {
      sales,
      expenses,
      totalSales,
      totalExpenses,
      netProfit,
      totalOrders: sales.length
    };
  }, [dateFrom, dateTo]);

  const exportToCSV = () => {
    if (!reportData) return;
    
    const headers = ["ID", "Date", "Customer", "Total", "Method"];
    const rows = reportData.sales.map(s => [
      s.id,
      format(s.createdAt, 'yyyy-MM-dd HH:mm'),
      s.customerName,
      s.total.toFixed(2),
      s.paymentMethod
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `sales_report_${dateFrom}_to_${dateTo}.csv`);
    document.body.appendChild(link);
    link.click();
  };

  if (!reportData) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="text-primary" />
          {t('reports')}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 bg-card border rounded-lg p-1 px-3">
            <CalendarIcon className="w-4 h-4 text-muted-foreground" />
            <input 
              type="date" 
              className="bg-transparent border-none focus:outline-none text-sm p-1"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
            <span className="text-muted-foreground">-</span>
            <input 
              type="date" 
              className="bg-transparent border-none focus:outline-none text-sm p-1"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
          <Button variant="outline" onClick={exportToCSV} className="gap-2">
            <Download className="w-4 h-4" />
            CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="bg-green-100 p-3 rounded-xl">
                <ArrowUpRight className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('total_sales')}</p>
                <p className="text-2xl font-bold">{reportData.totalSales.toFixed(2)} MAD</p>
                <p className="text-xs text-muted-foreground">{reportData.totalOrders} {t('orders')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="bg-red-100 p-3 rounded-xl">
                <ArrowDownRight className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('total_expenses')}</p>
                <p className="text-2xl font-bold">{reportData.totalExpenses.toFixed(2)} MAD</p>
                <p className="text-xs text-muted-foreground">{reportData.expenses.length} {t('records')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="bg-primary/10 p-3 rounded-xl">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('net_profit')}</p>
                <p className="text-2xl font-bold text-primary">{reportData.netProfit.toFixed(2)} MAD</p>
                <p className="text-xs text-muted-foreground">{t('estimated')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="py-4 border-b">
          <CardTitle className="text-lg">{t('sales_history')}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('id')}</TableHead>
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('date')}</TableHead>
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('customer')}</TableHead>
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('payment')}</TableHead>
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('total')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reportData.sales.map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell>#{sale.id}</TableCell>
                  <TableCell>{format(sale.createdAt, 'PPp')}</TableCell>
                  <TableCell>{sale.customerName}</TableCell>
                  <TableCell>{t(sale.paymentMethod)}</TableCell>
                  <TableCell className="font-bold">{sale.total.toFixed(2)} MAD</TableCell>
                </TableRow>
              ))}
              {reportData.sales.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                    {t('no_sales_found')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reports;
