import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Scan, X } from 'lucide-react';
import { usePOS } from '../../contexts/POSContext';
import { useProducts } from '../../contexts/ProductContext';
import { Button } from '../ui/Button';

export const BarcodeScanner: React.FC = () => {
  const { toggleScanning, addToCart } = usePOS();
  const { findProductByBarcode } = useProducts();
  const [scannedCode, setScannedCode] = useState('');

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        toggleScanning();
        return;
      }

      if (event.key === 'Enter') {
        const product = findProductByBarcode(scannedCode);
        if (product) {
          addToCart(product);
          setScannedCode('');
          toggleScanning();
        }
        return;
      }

      if (event.key.match(/[0-9]/)) {
        setScannedCode(prev => prev + event.key);
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [scannedCode, findProductByBarcode, addToCart, toggleScanning]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center"
    >
      <motion.div
        initial={{ scale: 0.8, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 20 }}
        className="bg-gray-800 rounded-2xl p-8 max-w-md w-full mx-4 border border-gray-700"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
              <Scan className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Barcode Scanner</h3>
              <p className="text-sm text-gray-400">Scan or type barcode</p>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleScanning}
            className="p-2"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Scanner Animation */}
        <div className="bg-gray-900 rounded-lg p-8 mb-6 relative overflow-hidden">
          <div className="flex flex-col items-center justify-center space-y-4">
            {/* Scanning Line Animation */}
            <div className="relative w-48 h-32 border-2 border-primary-500 rounded-lg flex items-center justify-center">
              <motion.div
                className="absolute top-0 left-0 right-0 h-0.5 bg-primary-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]"
                animate={{ y: [0, 120] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              />
              <Scan className="w-8 h-8 text-primary-400" />
            </div>

            {/* Scanned Code Display */}
            <div className="text-center">
              <p className="text-sm text-gray-400 mb-2">Scanned Code:</p>
              <div className="bg-gray-800 rounded-lg px-4 py-2 font-mono text-lg text-primary-400">
                {scannedCode || '_______________'}
              </div>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="space-y-2 text-sm text-gray-400">
          <p>• Point the scanner at a barcode</p>
          <p>• Or type the barcode manually</p>
          <p>• Press Enter to add to cart</p>
          <p>• Press Escape to close</p>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 flex space-x-3">
          <Button
            variant="primary"
            size="sm"
            className="flex-1"
            disabled={!scannedCode}
          >
            Add to Cart
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setScannedCode('')}
          >
            Clear
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};
