import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Store, MapPin, Phone } from 'lucide-react';
import { useCompany } from '../../contexts/CompanyContext';
import { Tables, TablesInsert, TablesUpdate } from '../../types/supabase';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

type StoreType = Tables<'stores'>;

interface StoreFormProps {
  isOpen: boolean;
  onClose: () => void;
  store: StoreType | null;
}

export const StoreForm: React.FC<StoreFormProps> = ({ isOpen, onClose, store }) => {
  const { addStore, updateStore } = useCompany();
  
  const getInitialState = (): Omit<TablesInsert<'stores'>, 'company_id' | 'created_at' | 'id'> => ({
    name: '',
    address: '',
    phone: '',
    settings: null,
  });

  const [formData, setFormData] = useState(getInitialState());

  useEffect(() => {
    if (store) {
      setFormData({
        name: store.name || '',
        address: store.address || '',
        phone: store.phone || '',
        settings: store.settings || null,
      });
    } else {
      setFormData(getInitialState());
    }
  }, [store, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (store) {
      await updateStore(store.id, formData as TablesUpdate<'stores'>);
    } else {
      await addStore(formData as TablesInsert<'stores'>);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="bg-gray-800 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-hidden border border-gray-700 flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-700 flex-shrink-0">
            <div>
              <h3 className="text-xl font-bold text-white">
                {store ? 'Edit Store' : 'Add New Store'}
              </h3>
              <p className="text-sm text-gray-400">
                {store ? 'Update store details' : 'Enter the details for your new store'}
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="p-2">
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-4">
            <Input
              label="Store Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              icon={<Store className="w-4 h-4" />}
              required
            />
            <Input
              label="Address"
              name="address"
              value={formData.address || ''}
              onChange={handleChange}
              icon={<MapPin className="w-4 h-4" />}
            />
            <Input
              label="Phone Number"
              name="phone"
              value={formData.phone || ''}
              onChange={handleChange}
              icon={<Phone className="w-4 h-4" />}
            />
          </form>

          {/* Footer */}
          <div className="flex justify-end space-x-3 p-6 border-t border-gray-700 bg-gray-800 flex-shrink-0">
            <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
            <Button variant="primary" glow type="submit">
              {store ? 'Save Changes' : 'Create Store'}
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
