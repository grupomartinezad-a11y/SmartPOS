import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Package, DollarSign, Hash, Barcode } from 'lucide-react';
import { useProducts } from '../../contexts/ProductContext';
import { TablesInsert, TablesUpdate } from '../../types/supabase';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

type Product = TablesInsert<'products'> & { id?: string };

interface ProductFormProps {
  isOpen: boolean;
  onClose: () => void;
  product: Tables<'products'> | null;
}

export const ProductForm: React.FC<ProductFormProps> = ({ isOpen, onClose, product }) => {
  const { addProduct, updateProduct } = useProducts();

  const getInitialFormData = (): Omit<Product, 'company_id' | 'created_at'> => ({
    name: '',
    sku: '',
    barcode: '',
    description: '',
    category: '',
    price: 0,
    cost: 0,
    stock: 0,
    min_stock: 0,
    is_active: true,
    image: '',
  });

  const [formData, setFormData] = useState(getInitialFormData());

  useEffect(() => {
    if (product) {
      setFormData({
        id: product.id,
        name: product.name,
        sku: product.sku,
        barcode: product.barcode || '',
        description: product.description || '',
        category: product.category || '',
        price: product.price,
        cost: product.cost || 0,
        stock: product.stock,
        min_stock: product.min_stock,
        is_active: product.is_active,
        image: product.image || '',
      });
    } else {
      setFormData(getInitialFormData());
    }
  }, [product, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const isCheckbox = type === 'checkbox';
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: isCheckbox ? checked : (type === 'number' ? parseFloat(value) || 0 : value),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (product && product.id) {
      const { id, ...updateData } = formData;
      await updateProduct(product.id, updateData as TablesUpdate<'products'>);
    } else {
      await addProduct(formData as TablesInsert<'products'>);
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
          className="bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden border border-gray-700 flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-700 flex-shrink-0">
            <div>
              <h3 className="text-xl font-bold text-white">
                {product ? 'Edit Product' : 'Add New Product'}
              </h3>
              <p className="text-sm text-gray-400">
                {product ? 'Update the details of your product' : 'Fill in the details to create a new product'}
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="p-2">
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <Input
                  label="Product Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  icon={<Package className="w-4 h-4" />}
                  required
                />
                <Input
                  label="SKU"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  icon={<Hash className="w-4 h-4" />}
                  required
                />
                <Input
                  label="Barcode (EAN, UPC)"
                  name="barcode"
                  value={formData.barcode || ''}
                  onChange={handleChange}
                  icon={<Barcode className="w-4 h-4" />}
                />
                <Input
                  label="Category"
                  name="category"
                  value={formData.category || ''}
                  onChange={handleChange}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-300">Description</label>
                  <textarea
                    name="description"
                    value={formData.description || ''}
                    onChange={handleChange}
                    rows={4}
                    className="mt-1 block w-full rounded-lg border border-gray-600 bg-gray-800 text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Price (USD)"
                    name="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={handleChange}
                    icon={<DollarSign className="w-4 h-4" />}
                    required
                  />
                  <Input
                    label="Cost (USD)"
                    name="cost"
                    type="number"
                    step="0.01"
                    value={formData.cost || 0}
                    onChange={handleChange}
                    icon={<DollarSign className="w-4 h-4" />}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Stock Quantity"
                    name="stock"
                    type="number"
                    value={formData.stock}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Min. Stock Level"
                    name="min_stock"
                    type="number"
                    value={formData.min_stock}
                    onChange={handleChange}
                    required
                  />
                </div>
                 <Input
                  label="Image URL"
                  name="image"
                  value={formData.image || ''}
                  onChange={handleChange}
                />
                <div className="flex items-center pt-4">
                  <input
                    id="is_active"
                    name="is_active"
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <label htmlFor="is_active" className="ml-3 text-sm text-gray-300">
                    Product is Active
                  </label>
                </div>
              </div>
            </div>
          </form>

          {/* Footer */}
          <div className="flex justify-end space-x-3 p-6 border-t border-gray-700 bg-gray-800 flex-shrink-0">
            <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
            <Button variant="primary" glow type="submit">
              {product ? 'Save Changes' : 'Create Product'}
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
