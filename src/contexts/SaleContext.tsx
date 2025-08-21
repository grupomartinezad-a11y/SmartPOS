import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';
import { Tables, TablesInsert } from '../types/supabase';

// Define a more specific type for sales with the joined profile data
export type SaleWithCashier = Tables<'sales'> & {
  profiles: {
    name: string | null;
  } | null;
};

interface SaleContextType {
  sales: SaleWithCashier[];
  isLoading: boolean;
  addSale: (saleData: Omit<Tables<'sales'>, 'id' | 'created_at' | 'company_id'>) => Promise<Tables<'sales'> | null>;
}

const SaleContext = createContext<SaleContextType | undefined>(undefined);

export const useSales = () => {
  const context = useContext(SaleContext);
  if (!context) throw new Error('useSales must be used within a SaleProvider');
  return context;
};

export const SaleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile } = useAuth();
  const [sales, setSales] = useState<SaleWithCashier[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (profile?.company_id) {
      setIsLoading(true);
      const fetchSales = async () => {
        const { data, error } = await supabase
          .from('sales')
          .select('*, profiles(name)') // Join with profiles table to get cashier name
          .eq('company_id', profile.company_id!)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching sales:', error);
        } else {
          setSales(data as SaleWithCashier[] || []);
        }
        setIsLoading(false);
      };
      fetchSales();
    } else if (!profile) {
      setIsLoading(false);
      setSales([]);
    }
  }, [profile]);

  const addSale = useCallback(async (saleData: Omit<Tables<'sales'>, 'id' | 'created_at' | 'company_id'>): Promise<Tables<'sales'> | null> => {
    if (!profile?.company_id) return null;
    
    const { data, error } = await supabase
      .from('sales')
      .insert({ ...saleData, company_id: profile.company_id })
      .select()
      .single();

    if (error) {
      console.error('Error adding sale:', error);
      return null;
    }

    if (data) {
      // Fetch the newly created sale with the cashier's name
      const { data: newSaleWithCashier, error: fetchError } = await supabase
        .from('sales')
        .select('*, profiles(name)')
        .eq('id', data.id)
        .single();
      
      if (fetchError) {
        console.error("Error fetching new sale with cashier name", fetchError);
        // Fallback to adding without the name
        setSales(prev => [{ ...data, profiles: { name: profile.name } }, ...prev]);
      } else if (newSaleWithCashier) {
        setSales(prev => [newSaleWithCashier as SaleWithCashier, ...prev]);
      }
      return data;
    }
    return null;
  }, [profile]);

  return (
    <SaleContext.Provider value={{ sales, isLoading, addSale }}>
      {children}
    </SaleContext.Provider>
  );
};
