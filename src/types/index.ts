export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'store_manager' | 'cashier';
  companyId: string;
  storeId?: string;
  avatar?: string;
  permissions: string[];
  isActive: boolean;
  createdAt: Date;
  lastLogin?: Date;
}

export interface Company {
  id: string;
  name: string;
  logo?: string;
  subscription: {
    plan: 'basic' | 'premium' | 'enterprise';
    status: 'active' | 'trial' | 'suspended';
    expiresAt: Date;
    features: string[];
  };
  settings: {
    baseCurrency: 'USD';
    localCurrency: 'VES';
    exchangeRateSource: 'bcv' | 'manual';
    taxRate: number;
    theme: {
      primaryColor: string;
      accentColor: string;
      logo?: string;
      darkMode: boolean;
    };
    billing: {
      address: string;
      taxId: string;
      invoicePrefix: string;
    };
  };
}

export interface Store {
  id: string;
  companyId: string;
  name: string;
  address: string;
  phone?: string;
  managerId: string;
  isActive: boolean;
  settings: {
    allowNegativeStock: boolean;
    requireBarcodes: boolean;
    allowDiscounts: boolean;
    maxDiscountPercent: number;
    theme?: {
      primaryColor: string;
      logo?: string;
    };
    printSettings: {
      receiptHeader: string;
      receiptFooter: string;
      printLogo: boolean;
    };
  };
  operatingHours: {
    [key: string]: { open: string; close: string; closed: boolean };
  };
}

export interface Product {
  id: string;
  companyId: string;
  sku: string;
  barcode?: string;
  name: string;
  description?: string;
  category: string;
  brand?: string;
  price: number;
  cost: number;
  margin: number;
  tax: number;
  stock: number;
  minStock: number;
  maxStock?: number;
  isActive: boolean;
  image?: string;
  variants?: ProductVariant[];
  tags: string[];
  supplier?: string;
  lastRestocked?: Date;
}

export interface ProductVariant {
  id: string;
  name: string;
  sku: string;
  barcode?: string;
  price: number;
  stock: number;
  attributes: { [key: string]: string };
}

export interface InventoryMovement {
  id: string;
  productId: string;
  storeId: string;
  type: 'sale' | 'purchase' | 'adjustment' | 'transfer_in' | 'transfer_out' | 'return';
  quantity: number;
  reason?: string;
  userId: string;
  reference?: string;
  createdAt: Date;
}

export interface CartItem {
  product: Product;
  quantity: number;
  variant?: ProductVariant;
  discount?: number;
  discountType?: 'percent' | 'fixed';
  note?: string;
  tax: number;
}

export interface Sale {
  id: string;
  invoiceNumber: string;
  storeId: string;
  cashierId: string;
  cashierName?: string;
  customerId?: string;
  items: CartItem[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  tip?: number;
  total: number;
  totalUSD: number;
  totalVES: number;
  exchangeRate: number;
  paymentMethod: 'cash' | 'card' | 'transfer' | 'mixed';
  paymentDetails?: any;
  status: 'completed' | 'pending' | 'refunded' | 'partially_refunded';
  refundedAmount?: number;
  createdAt: Date;
  notes?: string;
  receiptPrinted: boolean;
  shiftId?: string;
}

export interface CashShift {
  id: string;
  storeId: string;
  cashierId: string;
  startAmount: number;
  endAmount?: number;
  expectedAmount?: number;
  difference?: number;
  sales: Sale[];
  returns: Sale[];
  totalSales: number;
  totalReturns: number;
  cashCount?: { [denomination: string]: number };
  startedAt: Date;
  endedAt?: Date;
  status: 'open' | 'closed';
  notes?: string;
}

export interface ExchangeRate {
  value: number;
  source: 'bcv' | 'manual';
  updatedAt: Date;
  isLoading: boolean;
  error?: string;
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  taxId?: string;
  totalPurchases: number;
  lastPurchase?: Date;
  createdAt: Date;
}

export interface Report {
  id: string;
  name: string;
  type: 'sales' | 'inventory' | 'financial' | 'customer';
  dateRange: { start: Date; end: Date };
  filters: any;
  data: any;
  generatedAt: Date;
  generatedBy: string;
}

export interface Promotion {
  id: string;
  storeId: string;
  name: string;
  description: string;
  type: 'percentage' | 'fixed' | 'buy_x_get_y';
  value: number;
  minPurchase?: number;
  maxDiscount?: number;
  applicableProducts: string[];
  isActive: boolean;
  startDate: Date;
  endDate: Date;
}

export interface Supplier {
  id: string;
  companyId: string;
  name: string;
  contact: string;
  email?: string;
  phone?: string;
  address?: string;
  products: string[];
  isActive: boolean;
}

export interface StockAlert {
  id: string;
  productId: string;
  storeId: string;
  type: 'low_stock' | 'out_of_stock' | 'overstock';
  currentStock: number;
  threshold: number;
  isRead: boolean;
  createdAt: Date;
}
