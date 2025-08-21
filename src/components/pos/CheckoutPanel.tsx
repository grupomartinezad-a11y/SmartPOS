import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, DollarSign, Smartphone, Edit, Save, AlertTriangle, RefreshCw } from 'lucide-react';
import { usePOS } from '../../contexts/POSContext';
import { useCompany } from '../../contexts/CompanyContext';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import clsx from 'clsx';

interface CheckoutPanelProps {
  onCheckout: () => void;
}

export const CheckoutPanel: React.FC<CheckoutPanelProps> = ({ onCheckout }) => {
  const { cart, getCartTotal, getCartSubtotal, getCartTax, paymentMethod, setPaymentMethod } = usePOS();
  const { exchangeRate, setManualExchangeRate, refreshExchangeRate } = useCompany();
  const [isRateEditing, setIsRateEditing] = useState(false);
  const [manualRate, setManualRate] = useState(exchangeRate.value.toString());

  const subtotal = getCartSubtotal();
  const tax = getCartTax();
  const total = getCartTotal();
  const totalInBs = total * exchangeRate.value;

  const handleSaveRate = () => {
    const newRateValue = parseFloat(manualRate);
    if (!isNaN(newRateValue) && newRateValue > 0) {
      setManualExchangeRate(newRateValue);
      console.log(`AUDIT: Tasa de cambio actualizada manualmente a ${newRateValue} por el usuario.`);
    }
    setIsRateEditing(false);
  };

  const paymentMethods = [
    { id: 'cash', name: 'Efectivo', icon: DollarSign },
    { id: 'card', name: 'Tarjeta', icon: CreditCard },
    { id: 'transfer', name: 'Transf.', icon: Smartphone },
  ];

  return (
    <div className="h-full flex flex-col p-6 space-y-6">
      <h2 className="text-xl font-bold text-white">Detalles de Cobro</h2>

      {/* Exchange Rate */}
      <Card className={clsx(
        'border',
        exchangeRate.source === 'manual' ? 'border-warning-500/50' : 'border-gray-700'
      )}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-300">Tasa de Cambio</h3>
          <div className="flex items-center space-x-2">
            {exchangeRate.source === 'manual' && <AlertTriangle className="w-4 h-4 text-warning-400" title="Tasa manual" />}
            <Button variant="ghost" size="sm" className="p-1" onClick={() => setIsRateEditing(!isRateEditing)}>
              <Edit className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="p-1" onClick={refreshExchangeRate} disabled={exchangeRate.isLoading}>
               <motion.div animate={exchangeRate.isLoading ? { rotate: 360 } : {}} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                <RefreshCw className="w-4 h-4" />
              </motion.div>
            </Button>
          </div>
        </div>
        {isRateEditing ? (
          <div className="flex items-center space-x-2">
            <Input
              type="number"
              step="0.01"
              value={manualRate}
              onChange={(e) => setManualRate(e.target.value)}
              className="text-lg flex-1"
            />
            <Button variant="primary" size="sm" className="p-2" onClick={handleSaveRate}>
              <Save className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <p className="text-2xl font-bold text-accent-400">{exchangeRate.value.toFixed(2)} Bs por $1</p>
        )}
        <p className="text-xs text-gray-500 mt-1">
          Fuente: {exchangeRate.source === 'bcv' ? 'BCV (Automática)' : 'Manual'}
        </p>
        {exchangeRate.error && <p className="text-xs text-danger-400 mt-1">{exchangeRate.error}</p>}
      </Card>

      {/* Payment Method */}
      <Card>
        <h3 className="text-sm font-medium text-gray-300 mb-3">Método de Pago</h3>
        <div className="grid grid-cols-3 gap-2">
          {paymentMethods.map(method => (
            <Button
              key={method.id}
              variant={paymentMethod === method.id ? 'primary' : 'secondary'}
              onClick={() => setPaymentMethod(method.id as any)}
              className="p-3 h-auto flex flex-col space-y-1 text-xs"
            >
              <method.icon className="w-5 h-5" />
              <span>{method.name}</span>
            </Button>
          ))}
        </div>
      </Card>

      {/* Totals Summary */}
      <Card className="flex-grow">
        <h3 className="text-sm font-medium text-gray-300 mb-3">Resumen</h3>
        <div className="space-y-3">
          <div className="flex justify-between text-gray-300">
            <span>Subtotal (USD)</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-300">
            <span>IVA 16% (USD)</span>
            <span>${tax.toFixed(2)}</span>
          </div>
          <div className="border-t border-gray-600 my-2"></div>
          <div className="flex justify-between text-white font-bold text-lg">
            <span>Total (USD)</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-accent-400 font-bold text-2xl">
            <span>Total (Bs)</span>
            <span>{totalInBs.toFixed(2)}</span>
          </div>
        </div>
      </Card>

      {/* Checkout Button */}
      <div className="mt-auto">
        <motion.div
          animate={cart.length > 0 ? {
            boxShadow: [
              '0 0 10px rgb(22 163 74 / 0.5), 0 0 20px rgb(22 163 74 / 0.3)',
              '0 0 20px rgb(22 163 74 / 0.8), 0 0 40px rgb(22 163 74 / 0.5)',
              '0 0 10px rgb(22 163 74 / 0.5), 0 0 20px rgb(22 163 74 / 0.3)',
            ]
          } : {}}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="rounded-lg"
        >
          <Button
            variant="success"
            size="xl"
            onClick={onCheckout}
            disabled={cart.length === 0}
            className="w-full text-lg font-bold"
          >
            Cobrar (F2)
          </Button>
        </motion.div>
      </div>
    </div>
  );
};
