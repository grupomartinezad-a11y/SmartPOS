import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Minus, ShoppingCart, X } from 'lucide-react';
import { usePOS } from '../../contexts/POSContext';
import { useCompany } from '../../contexts/CompanyContext';
import { Button } from '../ui/Button';

export const Cart: React.FC = () => {
  const { cart, updateQuantity, removeFromCart, clearCart, getCartSubtotal } = usePOS();
  const { exchangeRate } = useCompany();

  const subtotal = getCartSubtotal();
  const tax = subtotal * 0.16; // 16% IVA
  const total = subtotal; // Price includes tax

  return (
    <div className="h-full flex flex-col">
      {/* Cart Header */}
      <div className="p-6 border-b border-gray-700/50 flex items-center justify-between flex-shrink-0">
        <h2 className="text-xl font-bold text-white flex items-center">
          <ShoppingCart className="w-5 h-5 mr-2 text-primary-400" />
          Carrito
        </h2>
        {cart.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearCart}
            className="text-red-400 hover:text-red-300"
          >
            <X className="w-4 h-4 mr-1" />
            Vaciar
          </Button>
        )}
      </div>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto p-4">
        <AnimatePresence>
          {cart.map((item, index) => (
            <motion.div
              key={item.product.id}
              layout
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ delay: index * 0.05 }}
              className="bg-gray-700/50 rounded-lg p-3 mb-3"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-3 flex-1">
                  <img src={item.product.image} alt={item.product.name} className="w-10 h-10 rounded-md object-cover" />
                  <div className="flex-1">
                    <h4 className="font-medium text-white text-sm leading-tight truncate">
                      {item.product.name}
                    </h4>
                    <p className="text-xs text-gray-400">
                      ${item.product.price.toFixed(2)} c/u
                    </p>
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFromCart(item.product.id)}
                  className="text-red-400 hover:text-red-300 p-1 -mr-1"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="flex items-center justify-between">
                {/* Quantity Controls */}
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                    className="p-1"
                  >
                    <Minus className="w-3 h-3" />
                  </Button>
                  
                  <span className="w-8 text-center text-white font-medium">
                    {item.quantity}
                  </span>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                    className="p-1"
                  >
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>

                {/* Item Total */}
                <div className="text-right">
                  <p className="font-bold text-white">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </p>
                  <p className="text-xs text-accent-400">
                    Bs {(item.product.price * item.quantity * exchangeRate.value).toFixed(2)}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {cart.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 p-4">
            <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mb-4">
              <motion.div
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <ShoppingCart className="w-8 h-8" />
              </motion.div>
            </div>
            <p className="text-lg font-medium mb-2">El carrito está vacío</p>
            <p className="text-sm text-center">
              Agrega productos desde la izquierda o escanea un código
            </p>
          </div>
        )}
      </div>

      {/* Cart Summary */}
      {cart.length > 0 && (
        <div className="p-4 border-t border-gray-700/50 bg-gray-800/80 flex-shrink-0">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Subtotal:</span>
              <span className="text-white font-medium">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">IVA (16%):</span>
              <span className="text-white font-medium">${(subtotal * 0.16).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t border-gray-600 pt-2 mt-2">
              <span className="text-white">Total (USD):</span>
              <span className="text-primary-400">${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span className="text-white">Total (Bs):</span>
              <span className="text-accent-400">Bs {(total * exchangeRate.value).toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
