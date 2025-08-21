import React from 'react';
import { motion } from 'framer-motion';
import { Printer, ShoppingCart } from 'lucide-react';
import { useCompany } from '../../contexts/CompanyContext';
import { useAuth } from '../../contexts/AuthContext';
import { Tables } from '../../types/supabase';
import { Button } from '../ui/Button';
import { format } from 'date-fns';

type Sale = Tables<'sales'>;

interface InvoiceReceiptProps {
  sale: Sale;
  onNewSale: () => void;
}

export const InvoiceReceipt: React.FC<InvoiceReceiptProps> = ({ sale, onNewSale }) => {
  const { company, stores } = useCompany();
  const { profile } = useAuth();
  const store = stores.find(s => s.id === sale.store_id);

  const handlePrint = () => {
    window.print();
  };

  const taxRate = 0.16; // Assuming 16%
  const subtotalBs = sale.total_ves / (1 + taxRate);
  const taxBs = sale.total_ves - subtotalBs;

  const saleItems = Array.isArray(sale.items) ? sale.items : [];

  return (
    <div className="flex flex-col max-h-[90vh]">
      {/* Header */}
      <div className="p-6 border-b border-gray-700 flex justify-between items-center no-print">
        <h3 className="text-xl font-bold text-white">Venta Completada</h3>
        <div className="flex space-x-3">
          <Button variant="secondary" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-2" />
            Imprimir Factura
          </Button>
          <Button variant="primary" glow onClick={onNewSale}>
            <ShoppingCart className="w-4 h-4 mr-2" />
            Nueva Venta
          </Button>
        </div>
      </div>

      {/* Receipt Content */}
      <div className="p-6 overflow-y-auto bg-gray-900">
        <motion.div
          id="invoice-receipt"
          className="bg-white text-black p-8 max-w-md mx-auto font-mono"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Company Header */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold">{company?.name}</h1>
            <p className="text-xs">{store?.name}</p>
            <p className="text-xs">{store?.address}</p>
            <p className="text-xs">Tel: {store?.phone}</p>
          </div>

          {/* Invoice Details */}
          <div className="mb-6">
            <h2 className="text-lg font-bold border-b border-dashed border-black pb-1 mb-2">FACTURA</h2>
            <div className="flex justify-between text-sm">
              <span>Nro Factura:</span>
              <span>{sale.invoice_number}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Fecha:</span>
              <span>{format(new Date(sale.created_at), 'dd/MM/yyyy')}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Hora:</span>
              <span>{format(new Date(sale.created_at), 'hh:mm:ss a')}</span>
            </div>
             <div className="flex justify-between text-sm">
              <span>Cajero:</span>
              <span>{profile?.name}</span>
            </div>
          </div>

          {/* Items Table */}
          <table className="w-full text-sm mb-6">
            <thead>
              <tr className="border-b border-dashed border-black">
                <th className="text-left font-bold py-1">Cant.</th>
                <th className="text-left font-bold py-1">Descripción</th>
                <th className="text-right font-bold py-1">P. Unit</th>
                <th className="text-right font-bold py-1">Total</th>
              </tr>
            </thead>
            <tbody>
              {saleItems.map((item: any, index) => (
                <tr key={index}>
                  <td className="py-1">{item.quantity}</td>
                  <td className="py-1">{item.name}</td>
                  <td className="text-right py-1">{(item.price * sale.exchange_rate).toFixed(2)}</td>
                  <td className="text-right py-1">{(item.price * item.quantity * sale.exchange_rate).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="border-t border-dashed border-black pt-2">
            <div className="flex justify-between text-sm">
              <span>Sub-Total Bs:</span>
              <span>{subtotalBs.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>IVA (16%) Bs:</span>
              <span>{taxBs.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg mt-2">
              <span>TOTAL Bs:</span>
              <span>{sale.total_ves.toFixed(2)}</span>
            </div>
          </div>

          {/* Reference */}
          <div className="border-t border-dashed border-black mt-4 pt-2 text-xs">
            <p>Monto de referencia:</p>
            <div className="flex justify-between">
              <span>Total USD:</span>
              <span>${sale.total_usd.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tasa de Cambio:</span>
              <span>{sale.exchange_rate.toFixed(2)} Bs/USD</span>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-8 text-xs">
            <p>{(store?.settings as any)?.printSettings?.receiptHeader || '¡Gracias por su compra!'}</p>
            <p>{(store?.settings as any)?.printSettings?.receiptFooter || 'Visítenos pronto.'}</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
