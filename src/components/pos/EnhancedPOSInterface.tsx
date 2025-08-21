import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Scan, 
  Settings,
  LayoutGrid,
  ShoppingCart,
  CreditCard
} from 'lucide-react';
import { usePOS } from '../../contexts/POSContext';
import { useProducts } from '../../contexts/ProductContext';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { ProductGrid } from './ProductGrid';
import { Cart } from './Cart';
import { PaymentModal } from './PaymentModal';
import { BarcodeScanner } from './BarcodeScanner';
import { CheckoutPanel } from './CheckoutPanel';
import clsx from 'clsx';

export const EnhancedPOSInterface: React.FC = () => {
  const { products } = useProducts();
  const { cart, isScanning, toggleScanning } = usePOS();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showPayment, setShowPayment] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [mobileView, setMobileView] = useState<'products' | 'cart' | 'checkout'>('products');

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.barcode?.includes(searchTerm) ||
                         product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory && product.isActive;
  });

  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))];

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'F1') {
      event.preventDefault();
      toggleScanning();
    } else if (event.key === 'F2' && cart.length > 0) {
      event.preventDefault();
      setShowPayment(true);
    } else if (event.key === 'F3') {
      event.preventDefault();
      setShowSettings(true);
    }
  };

  useEffect(() => {
    const activeElement = document.activeElement;
    if (activeElement && ['INPUT', 'TEXTAREA'].includes(activeElement.tagName)) {
      return;
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [cart.length]);

  const mobileNavItems = [
    { view: 'products', icon: LayoutGrid, label: 'Productos' },
    { view: 'cart', icon: ShoppingCart, label: 'Carrito' },
    { view: 'checkout', icon: CreditCard, label: 'Cobro' },
  ];

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex flex-col lg:flex-row overflow-hidden">
      {/* Main Content Area */}
      <div className="flex-1 flex lg:flex-row flex-col overflow-hidden pb-16 lg:pb-0">
        {/* Left Panel - Products */}
        <div className={clsx("lg:flex-[2] overflow-hidden flex flex-col", mobileView !== 'products' && 'hidden lg:flex')}>
          <div className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 mb-4">
              <div className="flex-1 relative">
                <Input
                  placeholder="Buscar o escanear... (F1)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  icon={<Search className="w-4 h-4" />}
                  glow={isScanning}
                  className="text-lg py-3 sm:py-4 pr-12 bg-gray-800/50 backdrop-blur-sm border-gray-600"
                />
                {isScanning && (
                  <motion.div
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2"
                  >
                    <Scan className="w-5 h-5 text-primary-400" />
                  </motion.div>
                )}
              </div>
              <div className="flex space-x-2">
                <Button
                  variant={isScanning ? 'success' : 'secondary'}
                  size="lg"
                  glow={isScanning}
                  onClick={toggleScanning}
                  className="px-4 sm:px-6 shadow-lg flex-1 sm:flex-none"
                >
                  <Scan className="w-5 h-5 sm:mr-2" />
                  <span className="hidden sm:inline">{isScanning ? 'Escaneando...' : 'Escanear (F1)'}</span>
                </Button>
                <Button variant="ghost" size="lg" onClick={() => setShowSettings(true)} className="px-4">
                  <Settings className="w-5 h-5" />
                </Button>
              </div>
            </div>
            <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
              {categories.map(category => (
                <Button key={category} variant={selectedCategory === category ? 'primary' : 'ghost'} size="sm" onClick={() => setSelectedCategory(category)} className="whitespace-nowrap min-w-fit">
                  {category === 'all' ? 'Todos' : category}
                </Button>
              ))}
            </div>
          </div>
          <div className="flex-1 overflow-hidden px-2 sm:px-4">
            <ProductGrid products={filteredProducts} />
          </div>
        </div>

        {/* Center Panel - Cart */}
        <div className={clsx("lg:flex-1 bg-gray-800/50 backdrop-blur-sm border-x-0 lg:border-x border-gray-700/50 flex flex-col shadow-lg", mobileView !== 'cart' && 'hidden lg:flex')}>
          <Cart />
        </div>

        {/* Right Panel - Checkout */}
        <div className={clsx("lg:w-96 bg-gray-800/90 backdrop-blur-sm flex flex-col shadow-2xl", mobileView !== 'checkout' && 'hidden lg:flex')}>
          <CheckoutPanel onCheckout={() => setShowPayment(true)} />
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-gray-900/80 backdrop-blur-sm border-t border-gray-700 p-1 flex justify-around z-20">
        {mobileNavItems.map(item => (
          <Button
            key={item.view}
            variant={mobileView === item.view ? 'primary' : 'ghost'}
            onClick={() => setMobileView(item.view as any)}
            className="flex flex-col items-center h-14 w-1/3"
          >
            <item.icon className="w-5 h-5 mb-1" />
            <span className="text-xs">{item.label}</span>
          </Button>
        ))}
      </div>

      {/* Barcode Scanner Overlay */}
      <AnimatePresence>{isScanning && <BarcodeScanner />}</AnimatePresence>

      {/* Payment Modal */}
      <PaymentModal isOpen={showPayment} onClose={() => setShowPayment(false)} />
    </div>
  );
};
