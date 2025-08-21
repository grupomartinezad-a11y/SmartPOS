import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, DollarSign, Smartphone, X } from 'lucide-react';
import { usePOS } from '../../contexts/POSContext';
import { useProducts } from '../../contexts/ProductContext';
import { useSales } from '../../contexts/SaleContext';
import { useAuth } from '../../contexts/AuthContext';
import { useCompany } from '../../contexts/CompanyContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { Tables } from '../../types/supabase';
import { InvoiceReceipt } from './InvoiceReceipt';

type Sale = Tables<'sales'>;

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose }) => {
  const { cart, getCartTotal, getCartSubtotal, getCartTax, clearCart, paymentMethod, setPaymentMethod } = usePOS();
  const { updateStock } = useProducts();
  const { addSale } = useSales();
  const { profile } = useAuth();
  const { exchangeRate, activeStore } = useCompany();
  
  const [cashReceived, setCashReceived] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);

  const subtotal = getCartSubtotal();
  const tax = getCartTax();
  const total = getCartTotal();
  const totalInBs = total * exchangeRate.value;
  const cashAmount = parseFloat(cashReceived) || 0;
  const change = Math.max(0, cashAmount - total);

  const handlePayment = async () => {
    if (!profile || !activeStore) return;

    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));

    const saleItems = cart.map(item => ({
      product_id: item.product.id,
      name: item.product.name,
      quantity: item.quantity,
      price: item.product.price,
      sku: item.product.sku,
    }));

    const newSaleData = {
      store_id: activeStore.id,
      cashier_id: profile.id,
      invoice_number: `INV-${Date.now()}`,
      items: saleItems,
      total_usd: total,
      total_ves: totalInBs,
      exchange_rate: exchangeRate.value,
      payment_method: paymentMethod,
      status: 'completed',
    };
    
    const newSale = await addSale(newSaleData);

    if (newSale) {
      // Update Stock for each item in cart
      for (const item of cart) {
        await updateStock(item.product.id, -item.quantity);
      }
      setCompletedSale(newSale);
    } else {
      // Handle error case
      console.error("Failed to save the sale.");
    }

    setIsProcessing(false);
  };

  const handleNewSale = () => {
    clearCart();
    setCompletedSale(null);
    setCashReceived('');
    onClose();
  };

  const paymentMethods = [
    { id: 'cash', name: 'Efectivo', icon: DollarSign, color: 'success' },
    { id: 'card', name: 'Tarjeta', icon: CreditCard, color: 'primary' },
    { id: 'transfer', name: 'Transf.', icon: Smartphone, color: 'accent' },
  ];

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-gray-800 rounded-2xl w-full h-full sm:h-auto sm:w-auto sm:max-w-2xl sm:max-h-[90vh] overflow-hidden border border-gray-700 flex flex-col"
      >
        <AnimatePresence mode="wait">
          {completedSale ? (
            <motion.div
              key="receipt"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="flex-1 flex flex-col"
            >
              <InvoiceReceipt sale={completedSale} onNewSale={handleNewSale} />
            </motion.div>
          ) : (
            <motion.div key="payment" className="flex-1 flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-700">
                <div>
                  <h3 className="text-xl font-bold text-white">Completar Pago</h3>
                  <p className="text-sm text-gray-400">{cart.length} productos en {activeStore?.name}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={onClose} className="p-2">
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <div className="p-4 sm:p-6 flex-1 overflow-y-auto">
                {/* Payment Summary */}
                <Card className="mb-6">
                  <div className="space-y-3">
                    <div className="flex justify-between text-lg">
                      <span className="text-gray-400">Total (USD):</span>
                      <span className="font-bold text-white">${total.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-2xl font-bold">
                      <span className="text-gray-400">Total (VES):</span>
                      <span className="text-accent-400">Bs {totalInBs.toFixed(2)}</span>
                    </div>
                    <div className="text-xs text-gray-500 border-t border-gray-700 pt-2">
                      Tasa de cambio: 1 USD = {exchangeRate.value.toFixed(2)} VES ({exchangeRate.source})
                    </div>
                  </div>
                </Card>

                {/* Payment Methods */}
                <div className="mb-6">
                  <h4 className="text-lg font-medium text-white mb-4">Método de Pago</h4>
                  <div className="grid grid-cols-3 gap-3">
                    {paymentMethods.map((method) => (
                      <Button
                        key={method.id}
                        variant={paymentMethod === method.id ? method.color as any : 'ghost'}
                        onClick={() => setPaymentMethod(method.id as any)}
                        className="p-4 h-auto flex flex-col space-y-2"
                      >
                        <method.icon className="w-6 h-6" />
                        <span className="text-sm">{method.name}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Cash Payment Details */}
                {paymentMethod === 'cash' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <Input
                      label="Efectivo Recibido (USD)"
                      type="number"
                      step="0.01"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      placeholder="0.00"
                      className="text-lg"
                    />
                    
                    {cashAmount > 0 && (
                      <Card className={change > 0 ? 'border-warning-500' : 'border-success-500'}>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-gray-400">Cambio:</span>
                            <span className={`font-bold text-lg ${change > 0 ? 'text-warning-400' : 'text-success-400'}`}>
                              ${change.toFixed(2)}
                            </span>
                          </div>
                          {change > 0 && (
                            <p className="text-sm text-warning-400">
                              Cambio en Bs: {(change * exchangeRate.value).toFixed(2)}
                            </p>
                          )}
                        </div>
                      </Card>
                    )}
                  </motion.div>
                )}
              </div>
              {/* Action Buttons */}
              <div className="flex space-x-3 p-4 sm:p-6 border-t border-gray-700">
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={onClose}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  variant="success"
                  size="lg"
                  glow
                  loading={isProcessing}
                  onClick={handlePayment}
                  disabled={
                    (paymentMethod === 'cash' && cashAmount < total) ||
                    isProcessing || !activeStore
                  }
                  className="flex-1"
                >
                  {isProcessing ? 'Procesando...' : 'Confirmar'}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};
