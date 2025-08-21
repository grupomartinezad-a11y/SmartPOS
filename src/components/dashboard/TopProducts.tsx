import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Package } from 'lucide-react';
import { Card } from '../ui/Card';
import { SaleWithCashier } from '../../contexts/SaleContext';

interface TopProductsProps {
  sales: SaleWithCashier[];
}

export const TopProducts: React.FC<TopProductsProps> = ({ sales }) => {
  const productSales = sales.reduce((acc, sale) => {
    const items = Array.isArray(sale.items) ? sale.items : [];
    items.forEach((item: any) => {
      if (!acc[item.product_id]) {
        acc[item.product_id] = {
          id: item.product_id,
          name: item.name,
          sales: 0,
          revenue: 0,
        };
      }
      acc[item.product_id].sales += item.quantity;
      acc[item.product_id].revenue += item.price * item.quantity;
    });
    return acc;
  }, {} as Record<string, { id: string; name: string; sales: number; revenue: number }>);

  const topProducts = Object.values(productSales)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Top Products (7d)</h3>
        <TrendingUp className="w-5 h-5 text-success-400" />
      </div>
      
      <div className="space-y-3">
        {topProducts.length > 0 ? topProducts.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center justify-between p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <Package className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-white font-medium text-sm">{product.name}</p>
                <p className="text-xs text-gray-400">{product.sales} units sold</p>
              </div>
            </div>
            
            <div className="text-right">
              <p className="text-white font-medium text-sm">${product.revenue.toFixed(2)}</p>
            </div>
          </motion.div>
        )) : (
          <p className="text-gray-400 text-sm">No sales data for this period.</p>
        )}
      </div>
    </Card>
  );
};
