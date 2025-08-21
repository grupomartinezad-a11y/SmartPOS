import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Scan, Calculator, CreditCard, DollarSign, ArrowRight } from 'lucide-react';
import { usePOS } from '../../contexts/POSContext';
import { useMockData } from '../../hooks/useMockData';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ProductGrid } from './ProductGrid';
import { Cart } from './Cart';
import { PaymentModal } from './PaymentModal';
import { BarcodeScanner } from './BarcodeScanner';

export const POSInterface: React.FC = () => {
  const { products } = useMockData();
  const { cart, isScanning, toggleScanning, getCartTotal } = usePOS();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showPayment, setShowPayment] = useState(false);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.barcode?.includes(searchTerm) ||
                         product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory && product.isActive;
  });

  const categories = ['all', ...new Set(products.map(p => p.category))];

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'F1') {
      event.preventDefault();
      toggleScanning();
    } else if (event.key === 'F2' && cart.length > 0) {
      event.preventDefault();
      setShowPayment(true);
    }
  };

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown as any);
    return () => document.removeEventListener('keydown', handleKeyDown as any);
  }, [cart.length]);

  return (
    <div className="h-screen bg-gray-900 flex">
      {/* Left Panel - Search & Products */}
      <div className="flex-1 p-6 overflow-hidden">
        <div className="h-full flex flex-col">
          {/* Search Header */}
          <div className="mb-6">
            <div className="flex space-x-4 mb-4">
              <div className="flex-1">
                <Input
                  placeholder="Search products, scan barcode... (F1 to scan)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  icon={<Search className="w-4 h-4" />}
                  glow={isScanning}
                  className="text-lg py-3"
                />
              </div>
              <Button
                variant={isScanning ? 'success' : 'secondary'}
                size="lg"
                glow={isScanning}
                onClick={toggleScanning}
                className="px-6"
              >
                <Scan className="w-5 h-5 mr-2" />
                {isScanning ? 'Scanning...' : 'Scan (F1)'}
              </Button>
            </div>

            {/* Category Filter */}
            <div className="flex space-x-2 overflow-x-auto pb-2">
              {categories.map(category => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className="whitespace-nowrap"
                >
                  {category === 'all' ? 'All Products' : category}
                </Button>
              ))}
            </div>
          </div>

          {/* Products Grid */}
          <div className="flex-1 overflow-hidden">
            <ProductGrid products={filteredProducts} />
          </div>
        </div>
      </div>

      {/* Right Panel - Cart & Checkout */}
      <div className="w-96 bg-gray-800 border-l border-gray-700 flex flex-col">
        {/* Cart Header */}
        <div className="p-6 border-b border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">Current Sale</h2>
            <div className="text-right">
              <p className="text-sm text-gray-400">Items: {cart.length}</p>
              <p className="text-lg font-bold text-white">
                ${getCartTotal().toFixed(2)}
              </p>
            </div>
          </div>
          
          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-2">
            <Button variant="ghost" size="sm">
              <Calculator className="w-4 h-4 mr-2" />
              Calculator
            </Button>
            <Button variant="ghost" size="sm">
              <DollarSign className="w-4 h-4 mr-2" />
              Discount
            </Button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-hidden">
          <Cart />
        </div>

        {/* Checkout Actions */}
        <div className="p-6 border-t border-gray-700 bg-gray-850">
          <AnimatePresence>
            {cart.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="space-y-3"
              >
                <Button
                  variant="primary"
                  size="lg"
                  glow
                  onClick={() => setShowPayment(true)}
                  className="w-full text-lg font-bold"
                >
                  <CreditCard className="w-5 h-5 mr-2" />
                  Pay ${getCartTotal().toFixed(2)} (F2)
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="ghost" size="sm">
                    Hold Sale
                  </Button>
                  <Button variant="ghost" size="sm">
                    Print Quote
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Barcode Scanner Overlay */}
      <AnimatePresence>
        {isScanning && <BarcodeScanner />}
      </AnimatePresence>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
      />
    </div>
  );
};
