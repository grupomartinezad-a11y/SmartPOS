import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Store, 
  MapPin, 
  Clock, 
  Settings, 
  Edit, 
  Trash2,
  Eye,
  Users
} from 'lucide-react';
import { useCompany } from '../../contexts/CompanyContext';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Tables } from '../../types/supabase';
import { StoreForm } from './StoreForm';

type StoreType = Tables<'stores'>;

export const StoreManagement: React.FC = () => {
  const { stores, deleteStore, isLoading } = useCompany();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<StoreType | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredStores = stores.filter(store =>
    store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (store.address && store.address.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleAddStore = () => {
    setEditingStore(null);
    setIsFormOpen(true);
  };

  const handleEditStore = (store: StoreType) => {
    setEditingStore(store);
    setIsFormOpen(true);
  };

  return (
    <>
      <div className="p-4 sm:p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Store Management</h1>
            <p className="text-gray-400">Manage your store locations and settings</p>
          </div>
          
          <Button
            variant="primary"
            glow
            onClick={handleAddStore}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Store
          </Button>
        </div>

        {/* Search and Filters */}
        <Card>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex-1 w-full">
              <Input
                placeholder="Search stores by name or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-gray-700"
              />
            </div>
            <Button variant="secondary" className="w-full sm:w-auto">
              <Settings className="w-4 h-4 mr-2" />
              Filters
            </Button>
          </div>
        </Card>

        {/* Stores Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredStores.map((store, index) => (
              <motion.div
                key={store.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card hover>
                  <div className="space-y-4">
                    {/* Store Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-primary-600">
                          <Store className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-white">{store.name}</h3>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditStore(store)}
                          className="p-2"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-400 hover:text-red-300 p-2"
                          onClick={() => deleteStore(store.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Store Info */}
                    <div className="space-y-3">
                      <div className="flex items-start space-x-2">
                        <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-gray-300">{store.address}</p>
                      </div>
                      
                      {store.phone && (
                        <div className="flex items-center space-x-2">
                          <Users className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <p className="text-sm text-gray-300">{store.phone}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredStores.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <Store className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No stores found</h3>
            <p className="text-gray-400">
              {searchTerm ? 'Try adjusting your search terms' : 'Get started by adding your first store'}
            </p>
          </div>
        )}
      </div>
      <StoreForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        store={editingStore}
      />
    </>
  );
};
