import { useState, useEffect } from 'react';
import { faker } from '@faker-js/faker';
import { Sale, Product, Store } from '../types';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';

export interface SalesMetrics {
  totalSales: number;
  totalRevenue: number;
  averageTicket: number;
  topProducts: Array<{
    product: Product;
    quantity: number;
    revenue: number;
  }>;
  salesByHour: Array<{
    hour: number;
    sales: number;
    revenue: number;
  }>;
  salesByDay: Array<{
    date: string;
    sales: number;
    revenue: number;
  }>;
  paymentMethods: Array<{
    method: string;
    count: number;
    amount: number;
  }>;
}

export interface InventoryMetrics {
  totalProducts: number;
  lowStockItems: number;
  outOfStockItems: number;
  totalValue: number;
  turnoverRate: number;
  topMovingProducts: Array<{
    product: Product;
    movement: number;
  }>;
}

export const useReports = () => {
  const [salesMetrics, setSalesMetrics] = useState<SalesMetrics | null>(null);
  const [inventoryMetrics, setInventoryMetrics] = useState<InventoryMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const generateReportsData = () => {
      // Generate sales metrics
      const totalSales = faker.number.int({ min: 100, max: 500 });
      const totalRevenue = faker.number.float({ min: 10000, max: 50000, fractionDigits: 2 });
      
      const salesByDay = Array.from({ length: 7 }, (_, i) => ({
        date: format(subDays(new Date(), 6 - i), 'MMM dd'),
        sales: faker.number.int({ min: 10, max: 80 }),
        revenue: faker.number.float({ min: 1000, max: 8000, fractionDigits: 2 })
      }));

      const salesByHour = Array.from({ length: 24 }, (_, i) => ({
        hour: i,
        sales: faker.number.int({ min: 0, max: 20 }),
        revenue: faker.number.float({ min: 0, max: 2000, fractionDigits: 2 })
      }));

      const paymentMethods = [
        {
          method: 'Cash',
          count: faker.number.int({ min: 50, max: 200 }),
          amount: faker.number.float({ min: 5000, max: 20000, fractionDigits: 2 })
        },
        {
          method: 'Card',
          count: faker.number.int({ min: 80, max: 250 }),
          amount: faker.number.float({ min: 8000, max: 25000, fractionDigits: 2 })
        },
        {
          method: 'Transfer',
          count: faker.number.int({ min: 30, max: 100 }),
          amount: faker.number.float({ min: 3000, max: 12000, fractionDigits: 2 })
        }
      ];

      const mockSalesMetrics: SalesMetrics = {
        totalSales,
        totalRevenue,
        averageTicket: totalRevenue / totalSales,
        topProducts: [],
        salesByHour,
        salesByDay,
        paymentMethods
      };

      // Generate inventory metrics
      const mockInventoryMetrics: InventoryMetrics = {
        totalProducts: faker.number.int({ min: 500, max: 2000 }),
        lowStockItems: faker.number.int({ min: 15, max: 50 }),
        outOfStockItems: faker.number.int({ min: 5, max: 20 }),
        totalValue: faker.number.float({ min: 50000, max: 200000, fractionDigits: 2 }),
        turnoverRate: faker.number.float({ min: 2.5, max: 8.5, fractionDigits: 1 }),
        topMovingProducts: []
      };

      setSalesMetrics(mockSalesMetrics);
      setInventoryMetrics(mockInventoryMetrics);
      setIsLoading(false);
    };

    generateReportsData();
  }, []);

  return {
    salesMetrics,
    inventoryMetrics,
    isLoading
  };
};
