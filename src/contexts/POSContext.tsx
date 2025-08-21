import React, { createContext, useContext, useState, useCallback } from 'react';
import { CartItem, Product, ExchangeRate } from '../types';
import { useCompany } from './CompanyContext';

interface POSContextType {
  cart: CartItem[];
  paymentMethod: 'cash' | 'card' | 'transfer';
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartSubtotal: () => number;
  getCartTax: () => number;
  setPaymentMethod: (method: 'cash' | 'card' | 'transfer') => void;
}

const POSContext = createContext<POSContextType | undefined>(undefined);

export const usePOS = () => {
  const context = useContext(POSContext);
  if (!context) {
    throw new Error('usePOS must be used within a POSProvider');
  }
  return context;
};

export const POSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'transfer'>('cash');

  const addToCart = useCallback((product: Product, quantity: number = 1) => {
    if (product.stock < 1) return; // Do not add out of stock products
    
    setCart(currentCart => {
      const existingItem = currentCart.find(item => item.product.id === product.id);
      
      if (existingItem) {
        return currentCart.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) }
            : item
        );
      } else {
        return [...currentCart, { product, quantity, tax: product.tax }];
      }
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart(currentCart => currentCart.filter(item => item.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const productInCart = cart.find(item => item.product.id === productId)?.product;
    if (!productInCart) return;

    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    
    setCart(currentCart =>
      currentCart.map(item =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(quantity, productInCart.stock) }
          : item
      )
    );
  }, [cart, removeFromCart]);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const getCartSubtotal = useCallback(() => {
    return cart.reduce((total, item) => {
      const itemPrice = item.variant?.price || item.product.price;
      return total + (itemPrice * item.quantity);
    }, 0);
  }, [cart]);

  const getCartTax = useCallback(() => {
    // This assumes a flat 16% tax rate on the subtotal
    return getCartSubtotal() * 0.16;
  }, [getCartSubtotal]);

  const getCartTotal = useCallback(() => {
    // In Venezuela, price usually includes tax (PVP = Base + IVA).
    // So, the total is the subtotal. The tax is calculated for display purposes.
    return getCartSubtotal();
  }, [getCartSubtotal]);

  return (
    <POSContext.Provider value={{
      cart,
      paymentMethod,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getCartTotal,
      getCartSubtotal,
      getCartTax,
      setPaymentMethod,
    }}>
      {children}
    </POSContext.Provider>
  );
};
