import { useState, useEffect } from 'react';
import { faker } from '@faker-js/faker';
import { Product, Sale, Store } from '../types';

// This hook is now deprecated in favor of ProductContext and SaleContext.
// It can be kept for other mock data generation if needed, or removed.

export const useMockData = () => {
  const [stores, setStores] = useState<Store[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const generateMockData = () => {
      // Generate mock stores
      const mockStores: Store[] = Array.from({ length: 5 }, (_, i) => ({
        id: `store-${i + 1}`,
        companyId: 'company-1',
        name: `${faker.company.name()} Store`,
        address: faker.location.streetAddress({ useFullAddress: true }),
        managerId: `manager-${i + 1}`,
        isActive: true,
        settings: {
          allowNegativeStock: faker.datatype.boolean(),
          requireBarcodes: faker.datatype.boolean(),
          allowDiscounts: true,
          maxDiscountPercent: 20,
          printSettings: {
            receiptHeader: 'Thank you!',
            receiptFooter: 'Come again!',
            printLogo: true,
          }
        },
        operatingHours: {
          monday: { open: '09:00', close: '18:00', closed: false },
          tuesday: { open: '09:00', close: '18:00', closed: false },
          wednesday: { open: '09:00', close: '18:00', closed: false },
          thursday: { open: '09:00', close: '18:00', closed: false },
          friday: { open: '09:00', close: '18:00', closed: false },
          saturday: { open: '10:00', close: '16:00', closed: false },
          sunday: { open: '12:00', close: '16:00', closed: true }
        }
      }));

      setStores(mockStores);
      setIsLoading(false);
    };

    generateMockData();
  }, []);

  return { stores, isLoading };
};
