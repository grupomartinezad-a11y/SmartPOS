import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Plus, 
  Filter, 
  Download, 
  AlertTriangle, 
  Package,
  Barcode,
  Edit,
  Eye,
  TrendingDown,
  TrendingUp
} from 'lucide-react';
import { useProducts } from '../../contexts/ProductContext';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { ProductForm } from './ProductForm';
import { Product } from '../../types';
import clsx from 'clsx';

export const InventoryManagement: React.FC = () => {
  const { products, isLoading } = useProducts();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const categories = ['all', ...new Set(products.map(p => p.category))];

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.barcode?.includes(searchTerm);
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesStock = stockFilter === 'all' ||
                        (stockFilter === 'low' && product.stock > 0 && product.stock <= product.minStock) ||
                        (stockFilter === 'out' && product.stock === 0) ||
                        (stockFilter === 'normal' && product.stock > product.minStock);
    
    return matchesSearch && matchesCategory && matchesStock;
  });

  const lowStockCount = products.filter(p => p.stock > 0 && p.stock <= p.minStock).length;
  const outOfStockCount = products.filter(p => p.stock === 0).length;

  const handleAddProduct = () => {
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-700 rounded w-1/3"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-32 bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="p-4 sm:p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Inventory Management</h1>
            <p className="text-gray-400">Manage your product catalog and stock levels</p>
          </div>
          
          <div className="flex space-x-3">
            <Button variant="secondary">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button variant="primary" glow onClick={handleAddProduct}>
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Products</p>
                <p className="text-2xl font-bold text-white">{products.length}</p>
              </div>
              <Package className="w-8 h-8 text-primary-400" />
            </div>
          </Card>
          
          <Card className={lowStockCount > 0 ? 'border-warning-500/50' : ''}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Low Stock</p>
                <p className="text-2xl font-bold text-warning-400">{lowStockCount}</p>
              </div>
              <TrendingDown className="w-8 h-8 text-warning-400" />
            </div>
          </Card>
          
          <Card className={outOfStockCount > 0 ? 'border-danger-500/50' : ''}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Out of Stock</p>
                <p className="text-2xl font-bold text-danger-400">{outOfStockCount}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-danger-400" />
            </div>
          </Card>
          
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Value</p>
                <p className="text-2xl font-bold text-success-400">
                  ${products.reduce((sum, p) => sum + (p.price * p.stock), 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-success-400" />
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex-1 w-full">
                <Input
                  placeholder="Search by name, SKU, or barcode..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  icon={<Search className="w-4 h-4" />}
                  className="bg-gray-700"
                />
              </div>
              <Button variant="secondary" className="w-full sm:w-auto">
                <Filter className="w-4 h-4 mr-2" />
                Advanced
              </Button>
            </div>
          </div>
        </Card>

        {/* Products List/Table */}
        <div className="md:hidden space-y-4">
          <AnimatePresence>
            {filteredProducts.slice(0, 20).map((product, index) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card>
                  <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 bg-gray-700 rounded-lg flex-shrink-0">
                      {product.image ? <img src={product.image} alt={product.name} className="w-full h-full object-cover rounded-lg"/> : <Package className="w-8 h-8 text-gray-400 m-auto"/>}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-white">{product.name}</p>
                      <p className="text-sm text-gray-400">{product.sku}</p>
                      <span className={`mt-2 inline-block px-2 py-1 rounded text-xs font-medium ${
                        product.isActive ? (product.stock === 0 ? 'bg-danger-600' : product.stock <= product.minStock ? 'bg-warning-600' : 'bg-success-600') + ' text-white' : 'bg-gray-600 text-gray-300'
                      }`}>
                        {product.isActive ? (product.stock === 0 ? 'Out of Stock' : product.stock <= product.minStock ? 'Low Stock' : 'In Stock') : 'Inactive'}
                      </span>
                    </div>
                    <div className="flex flex-col items-end">
                      <p className="font-bold text-lg text-white">${product.price.toFixed(2)}</p>
                      <p className="text-sm text-gray-400">Stock: {product.stock}</p>
                      <div className="flex space-x-1 mt-2">
                        <Button variant="ghost" size="sm" className="p-2"><Eye className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="sm" className="p-2" onClick={() => handleEditProduct(product)}><Edit className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="hidden md:block">
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Product</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">SKU</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Price</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Stock</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {filteredProducts.slice(0, 20).map((product, index) => (
                      <motion.tr
                        key={product.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                              {product.image ? <img src={product.image} alt={product.name} className="w-full h-full object-cover rounded-lg"/> : <Package className="w-5 h-5 text-gray-400" />}
                            </div>
                            <div>
                              <p className="font-medium text-white">{product.name}</p>
                              <p className="text-sm text-gray-400 truncate max-w-xs">{product.description}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4"><span className="font-mono text-sm text-gray-300">{product.sku}</span></td>
                        <td className="py-3 px-4"><p className="font-medium text-white">${product.price.toFixed(2)}</p></td>
                        <td className="py-3 px-4">
                          <p className={clsx('font-medium', product.stock === 0 ? 'text-danger-400' : product.stock <= product.minStock ? 'text-warning-400' : 'text-success-400')}>{product.stock}</p>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${product.isActive ? (product.stock === 0 ? 'bg-danger-600' : product.stock <= product.minStock ? 'bg-warning-600' : 'bg-success-600') + ' text-white' : 'bg-gray-600 text-gray-300'}`}>
                            {product.isActive ? (product.stock === 0 ? 'Out of Stock' : product.stock <= product.minStock ? 'Low Stock' : 'In Stock') : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex space-x-2">
                            <Button variant="ghost" size="sm" className="p-2"><Eye className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="sm" className="p-2" onClick={() => handleEditProduct(product)}><Edit className="w-4 h-4" /></Button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </Card>
        </div>
        
        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No products found</h3>
            <p className="text-gray-400">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
      <ProductForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        product={editingProduct}
      />
    </>
  );
};
