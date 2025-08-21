import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Download, Filter, Eye, Receipt, Calendar } from 'lucide-react';
import { useSales, SaleWithCashier } from '../../contexts/SaleContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { format } from 'date-fns';

export const SalesList: React.FC = () => {
  const { sales } = useSales();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSales = sales.filter(sale =>
    sale.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (sale.profiles?.name && sale.profiles.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Sales History</h1>
          <p className="text-gray-400">Review all completed transactions</p>
        </div>
        <Button variant="secondary">
          <Download className="w-4 h-4 mr-2" />
          Export Sales
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex-1 w-full">
            <Input
              placeholder="Search by invoice, sale ID, or cashier..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={<Search className="w-4 h-4" />}
              className="bg-gray-700"
            />
          </div>
          <div className="flex space-x-2 w-full sm:w-auto">
            <Button variant="secondary" className="flex-1 sm:flex-none">
              <Calendar className="w-4 h-4 mr-2" />
              Date
            </Button>
            <Button variant="secondary" className="flex-1 sm:flex-none">
              <Filter className="w-4 h-4 mr-2" />
              Filters
            </Button>
          </div>
        </div>
      </Card>

      {/* Sales List/Table */}
      <div className="md:hidden space-y-4">
        <AnimatePresence>
          {filteredSales.map((sale, index) => (
            <motion.div
              key={sale.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-mono text-sm text-primary-400">{sale.invoice_number}</p>
                    <p className="text-xs text-gray-400">{format(new Date(sale.created_at), 'MMM dd, yyyy, hh:mm a')}</p>
                    <p className="text-xs text-gray-400">Cashier: {sale.profiles?.name || 'N/A'}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg text-white">${sale.total_usd.toFixed(2)}</p>
                    <span className={`mt-1 inline-block px-2 py-1 rounded text-xs font-medium ${
                      sale.status === 'completed' ? 'bg-success-600 text-white' : 'bg-warning-600 text-white'
                    }`}>
                      {sale.status}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center mt-4 pt-2 border-t border-gray-700">
                  <p className="text-sm text-gray-300">{(sale.items as any[]).reduce((sum, item) => sum + item.quantity, 0)} items</p>
                  <div className="flex space-x-1">
                    <Button variant="ghost" size="sm" className="p-2"><Eye className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="sm" className="p-2"><Receipt className="w-4 h-4" /></Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="hidden md:block">
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Invoice #</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Cashier</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Items</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Total (USD)</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.map((sale, index) => (
                  <motion.tr
                    key={sale.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors"
                  >
                    <td className="py-3 px-4"><p className="font-mono text-sm text-primary-400">{sale.invoice_number}</p></td>
                    <td className="py-3 px-4 text-sm text-gray-300">{format(new Date(sale.created_at), 'MMM dd, yyyy, hh:mm a')}</td>
                    <td className="py-3 px-4 text-sm text-gray-300">{sale.profiles?.name || 'N/A'}</td>
                    <td className="py-3 px-4 text-sm text-center text-gray-300">{(sale.items as any[]).reduce((sum, item) => sum + item.quantity, 0)}</td>
                    <td className="py-3 px-4 font-medium text-white">${sale.total_usd.toFixed(2)}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${sale.status === 'completed' ? 'bg-success-600 text-white' : 'bg-warning-600 text-white'}`}>{sale.status}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="sm" className="p-2"><Eye className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="sm" className="p-2"><Receipt className="w-4 h-4" /></Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
      
      {filteredSales.length === 0 && (
        <div className="text-center py-12">
          <Receipt className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No sales found</h3>
          <p className="text-gray-400">{searchTerm ? 'Try adjusting your search terms' : 'Completed sales will appear here.'}</p>
        </div>
      )}
    </div>
  );
};
