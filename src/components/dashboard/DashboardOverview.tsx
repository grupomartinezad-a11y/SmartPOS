import React from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingCart, 
  Package, 
  AlertTriangle,
  BarChart3,
  Eye
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { useCompany } from '../../contexts/CompanyContext';
import { useSales } from '../../contexts/SaleContext';
import { useProducts } from '../../contexts/ProductContext';
import { SalesChart } from './SalesChart';
import { TopProducts } from './TopProducts';
import { RecentActivity } from './RecentActivity';
import { subDays, isWithinInterval } from 'date-fns';

export const DashboardOverview: React.FC = () => {
  const { exchangeRate, isLoading: companyLoading } = useCompany();
  const { sales, isLoading: salesLoading } = useSales();
  const { products, isLoading: productsLoading } = useProducts();

  const isLoading = companyLoading || salesLoading || productsLoading;

  // Calculate metrics from real data
  const today = new Date();
  const last7Days = { start: subDays(today, 7), end: today };
  
  const recentSales = sales.filter(sale => isWithinInterval(new Date(sale.created_at), last7Days));
  
  const totalRevenue = recentSales.reduce((sum, sale) => sum + sale.total_usd, 0);
  const totalSalesCount = recentSales.length;
  const averageTicket = totalSalesCount > 0 ? totalRevenue / totalSalesCount : 0;
  
  const totalProducts = products.length;
  const lowStockItems = products.filter(p => p.stock > 0 && p.stock <= p.min_stock).length;
  const inventoryValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0);

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6">
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-gray-800 h-32 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const metrics = [
    {
      title: 'Revenue (7d)',
      value: `$${totalRevenue.toFixed(2)}`,
      subtitle: `Bs ${(totalRevenue * exchangeRate.value).toFixed(2)}`,
      icon: DollarSign,
      color: 'success'
    },
    {
      title: 'Transactions (7d)',
      value: totalSalesCount.toString(),
      subtitle: `Avg: $${averageTicket.toFixed(2)}`,
      icon: ShoppingCart,
      color: 'primary'
    },
    {
      title: 'Products',
      value: totalProducts.toString(),
      subtitle: `${lowStockItems} low stock`,
      icon: Package,
      color: 'accent'
    },
    {
      title: 'Inventory Value',
      value: `$${inventoryValue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`,
      subtitle: `Total items: ${products.reduce((acc, p) => acc + p.stock, 0)}`,
      icon: TrendingUp,
      color: 'warning'
    }
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400">Welcome back! Here's what's happening.</p>
        </div>
        
        <div className="flex space-x-3">
          <Button variant="secondary" size="sm">
            <Eye className="w-4 h-4 mr-2" />
            View Reports
          </Button>
          <Button variant="primary" size="sm" glow>
            <BarChart3 className="w-4 h-4 mr-2" />
            Analytics
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card hover glow={metric.color === 'success'}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400 mb-1">{metric.title}</p>
                  <p className="text-2xl font-bold text-white mb-1">{metric.value}</p>
                  <p className="text-xs text-gray-500">{metric.subtitle}</p>
                </div>
                
                <div className={`w-12 h-12 rounded-lg bg-${metric.color}-600/20 flex items-center justify-center mb-2`}>
                  <metric.icon className={`w-6 h-6 text-${metric.color}-400`} />
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts and Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <div className="lg:col-span-2">
          <SalesChart sales={recentSales} />
        </div>
        
        {/* Recent Activity */}
        <div>
          <RecentActivity sales={recentSales.slice(0, 8)} />
        </div>
      </div>

      {/* Alerts and Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock Alerts */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Stock Alerts</h3>
            <AlertTriangle className="w-5 h-5 text-warning-400" />
          </div>
          
          <div className="space-y-3">
            {products.filter(p => p.stock <= p.min_stock).slice(0, 5).map((alert, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                <div>
                  <p className="text-white font-medium">{alert.name}</p>
                  <p className="text-sm text-gray-400">
                    Stock: {alert.stock} / Min: {alert.min_stock}
                  </p>
                </div>
                <div className={`px-2 py-1 rounded text-xs font-medium ${
                  alert.stock === 0 ? 'bg-danger-600 text-white' : 'bg-warning-600 text-white'
                }`}>
                  {alert.stock === 0 ? 'Out of Stock' : 'Low Stock'}
                </div>
              </div>
            ))}
             {products.filter(p => p.stock <= p.min_stock).length === 0 && (
              <p className="text-gray-400 text-sm">No stock alerts. Well done!</p>
            )}
          </div>
        </Card>

        {/* Top Products */}
        <TopProducts sales={recentSales} />
      </div>
    </div>
  );
};
