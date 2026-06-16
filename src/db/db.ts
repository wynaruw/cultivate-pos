import Dexie, { type Table } from 'dexie';

export interface Product {
  id?: number;
  name: string;
  nameEn: string;
  category: string;
  unit: string;
  buyingPrice: number;
  sellingPrice: number;
  stock: number;
  supplier: string;
  barcode?: string;
  lowStockThreshold: number;
  createdAt: Date;
}

export interface Customer {
  id?: number;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  notes?: string;
  creditBalance: number;
  createdAt: Date;
}

export interface SaleItem {
  productId: number;
  name: string;
  nameEn: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Sale {
  id?: number;
  customerId?: number;
  customerName: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'credit';
  createdAt: Date;
}

export interface Expense {
  id?: number;
  description: string;
  amount: number;
  date: Date;
  category: string;
}

export interface Settings {
  id?: number;
  storeName: string;
  storeNameEn: string;
  logo?: string;
  phone: string;
  address: string;
  taxRate: number;
  currency: string;
  currencyEn: string;
  lowStockThreshold: number;
  receiptHeader: string;
  receiptFooter: string;
  adminPassword?: string;
}

export class AppDatabase extends Dexie {
  products!: Table<Product>;
  customers!: Table<Customer>;
  sales!: Table<Sale>;
  expenses!: Table<Expense>;
  settings!: Table<Settings>;

  constructor() {
    super('GroceryDB');
    this.version(1).stores({
      products: '++id, name, nameEn, category, barcode',
      customers: '++id, name, phone',
      sales: '++id, customerId, customerName, createdAt',
      expenses: '++id, date, category',
      settings: '++id'
    });
  }
}

export const db = new AppDatabase();

// Initialize default settings if not exists
export async function initSettings() {
  const count = await db.settings.count();
  if (count === 0) {
    await db.settings.add({
      storeName: 'متجر الخضروات والفواكه',
      storeNameEn: 'Fresh Fruits & Vegetables',
      phone: '',
      address: '',
      taxRate: 0,
      currency: 'MAD',
      currencyEn: 'MAD',
      lowStockThreshold: 5,
      receiptHeader: 'شكراً لزيارتكم',
      receiptFooter: 'Welcome again'
    });
  }
}
