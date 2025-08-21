import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Plus, Package, AlertTriangle } from 'lucide-react';
import { Product } from '../../types';
import { usePOS } from '../../contexts/POSContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import clsx from 'clsx';

interface ProductGridProps {
  products: Product[];
}

export const ProductGrid: React.FC<ProductGridProps> = ({ products }) => {
  const { addToCart } = usePOS();
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement;
      if (activeElement && ['INPUT', 'TEXTAREA'].includes(activeElement.tagName)) {
        return;
      }
      
      const numCols = window.innerWidth > 1280 ? 4 : window.innerWidth > 1024 ? 3 : window.innerWidth > 768 ? 3 : 2;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setFocusedIndex(prev => Math.min(prev + numCols, products.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setFocusedIndex(prev => Math.max(prev - numCols, -1));
          break;
        case 'ArrowRight':
          e.preventDefault();
          setFocusedIndex(prev => (prev === -1 ? 0 : Math.min(prev + 1, products.length - 1)));
          break;
        case 'ArrowLeft':
          e.preventDefault();
          setFocusedIndex(prev => Math.max(prev - 1, -1));
          break;
        case 'Enter':
          if (focusedIndex !== -1 && products[focusedIndex]) {
            e.preventDefault();
            addToCart(products[focusedIndex]);
          }
          break;
        case 'Escape':
          setFocusedIndex(-1);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [products, focusedIndex, addToCart]);
  
  useEffect(() => {
    if (focusedIndex !== -1 && gridRef.current) {
      const focusedElement = gridRef.current.children[focusedIndex] as HTMLElement;
      focusedElement?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [focusedIndex]);
  
  useEffect(() => {
    setFocusedIndex(-1);
  }, [products]);

  return (
    <div ref={gridRef} className="h-full overflow-y-auto scrollbar-hide">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 p-2">
        {products.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card
              hover
              className={clsx(
                'cursor-pointer relative transition-all duration-200 p-3',
                { 'opacity-50': product.stock === 0 },
                { 'ring-2 ring-primary-500 animate-pulse-glow': focusedIndex === index }
              )}
              onClick={() => product.stock > 0 && addToCart(product)}
            >
              {/* Stock Warning */}
              {product.stock <= product.minStock && product.stock > 0 && (
                <div className="absolute top-2 right-2 text-warning-500">
                  <AlertTriangle className="w-4 h-4" />
                </div>
              )}

              {/* Product Image */}
              <div className="aspect-square bg-gray-700 rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Package className="w-8 h-8 text-gray-500" />
                )}
              </div>

              {/* Product Info */}
              <div className="space-y-2">
                <h3 className="font-medium text-white text-sm leading-tight truncate">
                  {product.name}
                </h3>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-base sm:text-lg font-bold text-primary-400">
                      ${product.price.toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-400">
                      Stock: {product.stock}
                    </p>
                  </div>
                  
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={product.stock === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(product);
                    }}
                    className="p-2 sm:p-2"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
      
      {products.length === 0 && (
        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
          <Package className="w-12 h-12 mb-4" />
          <p className="text-lg font-medium">No se encontraron productos</p>
          <p className="text-sm">Ajusta tu búsqueda o los filtros</p>
        </div>
      )}
    </div>
  );
};
