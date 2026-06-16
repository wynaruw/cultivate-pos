import React, { forwardRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { useLanguage } from '../contexts/LanguageContext';
import { format } from 'date-fns';

interface ReceiptProps {
  saleId: number | null;
}

const Receipt = forwardRef<HTMLDivElement, ReceiptProps>(({ saleId }, ref) => {
  const { language } = useLanguage();
  
  const sale = useLiveQuery(
    async () => {
      if (!saleId) return null;
      return db.sales.get(saleId);
    },
    [saleId]
  );

  const settings = useLiveQuery(() => db.settings.toCollection().first());

  if (!sale || !settings) return null;

  return (
    <div ref={ref} className="p-8 w-full max-w-[80mm] mx-auto text-black font-sans bg-white" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="text-center space-y-2 mb-6">
        <h1 className="text-xl font-bold uppercase">{language === 'ar' ? settings.storeName : settings.storeNameEn}</h1>
        <p className="text-sm">{settings.address}</p>
        <p className="text-sm">{settings.phone}</p>
        <div className="border-b-2 border-dashed my-4"></div>
        <p className="text-sm font-bold">INVOICE #{sale.id}</p>
        <p className="text-xs">{format(sale.createdAt, 'PPpp')}</p>
      </div>

      <div className="mb-4">
        <p className="text-sm"><span className="font-bold">Customer:</span> {sale.customerName}</p>
        <p className="text-sm"><span className="font-bold">Payment:</span> {sale.paymentMethod}</p>
      </div>

      <div className="border-b border-dashed mb-4"></div>

      <table className="w-full text-sm mb-4">
        <thead>
          <tr className="border-b">
            <th className="text-start py-1">Item</th>
            <th className="text-center py-1">Qty</th>
            <th className="text-end py-1">Total</th>
          </tr>
        </thead>
        <tbody>
          {sale.items.map((item, index) => (
            <tr key={index}>
              <td className="py-1">{language === 'ar' ? item.name : item.nameEn}</td>
              <td className="text-center py-1">{item.quantity}</td>
              <td className="text-end py-1">{item.total.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="border-t border-dashed pt-4 space-y-1">
        <div className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span>{sale.subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Discount</span>
          <span>-{sale.discount.toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-bold text-lg mt-2 pt-2 border-t">
          <span>TOTAL</span>
          <span>{sale.total.toFixed(2)} {language === 'ar' ? settings.currency : settings.currencyEn}</span>
        </div>
      </div>

      <div className="text-center mt-8 space-y-1">
        <p className="text-xs">{settings.receiptHeader}</p>
        <p className="text-xs italic font-medium">{settings.receiptFooter}</p>
      </div>
    </div>
  );
});

Receipt.displayName = 'Receipt';

export default Receipt;
