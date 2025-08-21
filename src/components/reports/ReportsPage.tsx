import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  Download, 
  Calendar, 
  Filter,
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  Eye
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useReports } from '../../hooks/useReports';
import { SalesChart } from '../dashboard/SalesChart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export const ReportsPage: React.FC = () => {
  const { salesMetrics, inventoryMetrics, isLoading } = useReports();
  const [selectedPeriod, setSelectedPeriod] = useState('7d');
  const [selectedReport, setSelectedReport] = useState('sales');

  const periods = [
    { key: '24h', label: 'Last 24 Hours' },
    { key: '7d', label: 'Last 7 Days' },
    { key: '30d', label: 'Last 30 Days' },
    { key: '90d', label: 'Last 90 Days' },
    { key: 'custom', label: 'Custom Range' }
  ];

  const reportTypes = [
    { key: 'sales', label: 'Sales Reports', icon: DollarSign },
    { key: 'inventory', label: 'Inventory Reports', icon: Package },
    { key: 'customers', label: 'Customer Reports', icon: Users },
    { key: 'financial', label: 'Financial Reports', icon: TrendingUp }
  ];

  const paymentMethodColors = ['#3B82F6', '#0EA5E9', '#10B981', '#F59E0B'];

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-700 rounded w-1/4"></div>
          <div className="grid grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Reports & Analytics</h1>
          <p className="text-gray-400">Comprehensive business insights and performance metrics</p>
        </div>
        
        <div className="flex space-x-3">
          <Button variant="secondary">
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
          <Button variant="primary" glow>
            <BarChart3 className="w-4 h-4 mr-2" />
            Create Report
          </Button>
        </div>
      </div>

      {/* Report Controls */}
      <Card>
        <div className="flex items-center justify-between">
          <div className="flex space-x-4">
            {/* Report Type */}
            <div className="flex space-x-2">
              {reportTypes.map(type => (
                <Button
                  key={type.key}
                  variant={selectedReport === type.key ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setSelectedReport(type.key)}
                >
                  <type.icon className="w-4 h-4 mr-2" />
                  {type.label}
                </Button>
              ))}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Period Selection */}
            <div className="flex space-x-2">
              {periods.map(period => (
                <Button
                  key={period.key}
                  variant={selectedPeriod === period.key ? 'accent' : 'ghost'}
                  size="sm"
                  onClick={() => setSelectedPeriod(period.key)}
                >
                  {period.label}
                </Button>
              ))}
            </div>
            
            <Button variant="secondary" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Filters
            </Button>
          </div>
        </div>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card glow>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Revenue</p>
                <p className="text-2xl font-bold text-success-400">
                  ${salesMetrics?.totalRevenue.toFixed(2)}
                </p>
                <p className="text-sm text-gray-500">+12.5% vs last period</p>
              </div>
              <DollarSign className="w-8 h-8 text-success-400" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Sales</p>
                <p className="text-2xl font-bold text-primary-400">{salesMetrics?.totalSales}</p>
                <p className="text-sm text-gray-500">+8.2% vs last period</p>
              </div>
              <ShoppingCart className="w-8 h-8 text-primary-400" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Average Ticket</p>
                <p className="text-2xl font-bold text-accent-400">
                  ${salesMetrics?.averageTicket.toFixed(2)}
                </p>
                <p className="text-sm text-gray-500">+3.7% vs last period</p>
              </div>
              <TrendingUp className="w-8 h-8 text-accent-400" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Inventory Turnover</p>
                <p className="text-2xl font-bold text-warning-400">
                  {inventoryMetrics?.turnoverRate}x
                </p>
                <p className="text-sm text-gray-500">+0.3x vs last period</p>
              </div>
              <Package className="w-8 h-8 text-warning-400" />
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Trend */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <SalesChart data={salesMetrics?.salesByDay || []} />
        </motion.div>

        {/* Payment Methods */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-white">Payment Methods</h3>
              <p className="text-sm text-gray-400">Distribution by payment type</p>
            </div>
            
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={salesMetrics?.paymentMethods}
                    dataKey="amount"
                    nameKey="method"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ method, amount }) => `${method}: $${amount.toFixed(0)}`}
                  >
                    {salesMetrics?.paymentMethods.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={paymentMethodColors[index % paymentMethodColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1F2937',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                      color: '#F3F4F6'
                    }}
                    formatter={(value: number) => [`$${value.toFixed(2)}`, 'Amount']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Sales by Hour */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <Card>
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-white">Sales by Hour</h3>
            <p className="text-sm text-gray-400">Peak performance hours analysis</p>
          </div>
          
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesMetrics?.salesByHour || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="hour" 
                  stroke="#9CA3AF"
                  fontSize={12}
                  formatter={(value) => `${value}:00`}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  fontSize={12}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F3F4F6'
                  }}
                  formatter={(value: number, name: string) => [
                    name === 'revenue' ? `$${value.toFixed(2)}` : value,
                    name === 'revenue' ? 'Revenue' : 'Sales Count'
                  ]}
                  labelFormatter={(hour) => `${hour}:00 - ${hour + 1}:00`}
                />
                <Bar dataKey="sales" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.div>

      {/* Quick Actions */}
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">Quick Report Actions</h3>
            <p className="text-sm text-gray-400">Generate and export common reports</p>
          </div>
          
          <div className="flex space-x-3">
            <Button variant="secondary" size="sm">
              <Eye className="w-4 h-4 mr-2" />
              View All Reports
            </Button>
            <Button variant="primary" size="sm">
              <Calendar className="w-4 h-4 mr-2" />
              Schedule Report
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
