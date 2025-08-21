import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';
import { Tables, TablesInsert, TablesUpdate } from '../types/supabase';

type Product = Tables<'products'>;

interface ProductContextType {
  products: Product[];
  isLoading: boolean;
  addProduct: (productData: TablesInsert<'products'>) => Promise<void>;
  updateProduct: (productId: string, updates: TablesUpdate<'products'>) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  findProductByBarcode: (barcode: string) => Product | undefined;
  updateStock: (productId: string, quantityChange: number) => Promise<void>;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) throw new Error('useProducts must be used within a ProductProvider');
  return context;
};

export const ProductProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (profile?.company_id) {
      setIsLoading(true);
      const fetchProducts = async () => {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('company_id', profile.company_id!);
        
        if (error) console.error('Error fetching products:', error);
        else setProducts(data || []);
        setIsLoading(false);
      };
      fetchProducts();
    } else if (!profile) {
      setIsLoading(false);
      setProducts([]);
    }
  }, [profile]);

  const addProduct = async (productData: TablesInsert<'products'>) => {
    if (!profile?.company_id) return;
    const { data, error } = await supabase
      .from('products')
      .insert({ ...productData, company_id: profile.company_id })
      .select()
      .single();
    if (error) console.error('Error adding product:', error);
    else if (data) setProducts(prev => [data, ...prev]);
  };

  const updateProduct = async (productId: string, updates: TablesUpdate<'products'>) => {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', productId)
      .select()
      .single();
    if (error) console.error('Error updating product:', error);
    else if (data) setProducts(prev => prev.map(p => (p.id === productId ? data : p)));
  };

  const deleteProduct = async (productId: string) => {
    const { error } = await supabase.from('products').delete().eq('id', productId);
    if (error) console.error('Error deleting product:', error);
    else setProducts(prev => prev.filter(p => p.id !== productId));
  };

  const findProductByBarcode = useCallback((barcode: string) => {
    return products.find(p => p.barcode === barcode);
  }, [products]);

  const updateStock = async (productId: string, quantityChange: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const newStock = Math.max(0, product.stock + quantityChange);
    await updateProduct(productId, { stock: newStock });
  };

  return (
    <ProductContext.Provider value={{ products, isLoading, addProduct, updateProduct, deleteProduct, findProductByBarcode, updateStock }}>
      {children}
    </ProductContext.Provider>
  );
};
