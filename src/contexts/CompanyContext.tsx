import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';
import { Tables, TablesInsert, TablesUpdate } from '../types/supabase';

type Store = Tables<'stores'>;
type Company = Tables<'companies'>;

interface ExchangeRate {
  value: number;
  source: 'bcv' | 'manual';
  updatedAt: Date;
  isLoading: boolean;
  error?: string;
}

interface CompanyContextType {
  company: Company | null;
  stores: Store[];
  activeStore: Store | null;
  setActiveStore: (store: Store) => void;
  exchangeRate: ExchangeRate;
  isLoading: boolean;
  refreshExchangeRate: () => Promise<void>;
  setManualExchangeRate: (rate: number) => void;
  addStore: (store: TablesInsert<'stores'>) => Promise<Store | null>;
  updateStore: (storeId: string, updates: TablesUpdate<'stores'>) => Promise<Store | null>;
  deleteStore: (storeId: string) => Promise<void>;
}

const CompanyContext = createContext<CompanyContextType | undefined>(undefined);

export const useCompany = () => {
  const context = useContext(CompanyContext);
  if (!context) throw new Error('useCompany must be used within a CompanyProvider');
  return context;
};

export const CompanyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile } = useAuth();
  const [company, setCompany] = useState<Company | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [activeStore, setActiveStore] = useState<Store | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [exchangeRate, setExchangeRate] = useState<ExchangeRate>({
    value: 36.50,
    updatedAt: new Date(),
    source: 'bcv',
    isLoading: true,
  });

  const fetchExchangeRate = useCallback(async () => {
    setExchangeRate(prev => ({ ...prev, isLoading: true, error: undefined }));
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      const mockRate = 36.58;
      setExchangeRate({ value: mockRate, source: 'bcv', updatedAt: new Date(), isLoading: false });
    } catch (error) {
      console.error("Failed to fetch exchange rate:", error);
      setExchangeRate(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to fetch rate. Using last known value.',
      }));
    }
  }, []);

  useEffect(() => {
    fetchExchangeRate();
  }, [fetchExchangeRate]);

  useEffect(() => {
    if (profile?.company_id) {
      setIsLoading(true);
      const fetchCompanyData = async () => {
        const { data: companyData, error: companyError } = await supabase
          .from('companies')
          .select('*')
          .eq('id', profile.company_id!)
          .single();

        if (companyError) console.error('Error fetching company:', companyError);
        else setCompany(companyData);

        const { data: storesData, error: storesError } = await supabase
          .from('stores')
          .select('*')
          .eq('company_id', profile.company_id!);

        if (storesError) {
          console.error('Error fetching stores:', storesError);
        } else {
          setStores(storesData || []);
          if (storesData && storesData.length > 0 && !activeStore) {
            setActiveStore(storesData[0]);
          }
        }

        setIsLoading(false);
      };
      fetchCompanyData();
    } else if (!profile) {
      setIsLoading(false);
      setCompany(null);
      setStores([]);
      setActiveStore(null);
    }
  }, [profile, activeStore]);

  const setManualExchangeRate = (rate: number) => {
    setExchangeRate({ value: rate, source: 'manual', updatedAt: new Date(), isLoading: false });
  };

  const addStore = async (storeData: TablesInsert<'stores'>): Promise<Store | null> => {
    if (!profile?.company_id) return null;
    const { data, error } = await supabase
      .from('stores')
      .insert({ ...storeData, company_id: profile.company_id })
      .select()
      .single();
    if (error) {
      console.error('Error adding store:', error);
      return null;
    }
    if (data) {
      setStores(prev => [...prev, data]);
      return data;
    }
    return null;
  };

  const updateStore = async (storeId: string, updates: TablesUpdate<'stores'>): Promise<Store | null> => {
    const { data, error } = await supabase
      .from('stores')
      .update(updates)
      .eq('id', storeId)
      .select()
      .single();
    if (error) {
      console.error('Error updating store:', error);
      return null;
    }
    if (data) {
      setStores(prev => prev.map(s => (s.id === storeId ? data : s)));
      if(activeStore?.id === storeId) setActiveStore(data);
      return data;
    }
    return null;
  };

  const deleteStore = async (storeId: string) => {
    const { error } = await supabase.from('stores').delete().eq('id', storeId);
    if (error) console.error('Error deleting store:', error);
    else {
      setStores(prev => prev.filter(s => s.id !== storeId));
      if (activeStore?.id === storeId) {
        const remainingStores = stores.filter(s => s.id !== storeId);
        setActiveStore(remainingStores.length > 0 ? remainingStores[0] : null);
      }
    }
  };

  return (
    <CompanyContext.Provider value={{
      company,
      stores,
      activeStore,
      setActiveStore,
      exchangeRate,
      isLoading,
      refreshExchangeRate: fetchExchangeRate,
      setManualExchangeRate,
      addStore,
      updateStore,
      deleteStore,
    }}>
      {children}
    </CompanyContext.Provider>
  );
};
