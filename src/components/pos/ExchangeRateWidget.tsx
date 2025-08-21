import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, TrendingUp, AlertCircle } from 'lucide-react';
import { useCompany } from '../../contexts/CompanyContext';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

export const ExchangeRateWidget: React.FC = () => {
  const { exchangeRate, refreshExchangeRate } = useCompany();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshRate = async () => {
    setIsRefreshing(true);
    await refreshExchangeRate();
    setIsRefreshing(false);
  };

  const timeSinceUpdate = Math.floor((Date.now() - new Date(exchangeRate.updatedAt).getTime()) / 1000 / 60); // minutes

  return (
    <Card className="bg-gradient-to-r from-accent-600/10 to-primary-600/10 border-accent-500/20 p-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-accent-600 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-medium text-white">Exchange Rate</p>
            <p className="text-xs text-gray-400">1 USD = {exchangeRate.value.toFixed(2)} VES</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {timeSinceUpdate > 30 && (
            <AlertCircle className="w-4 h-4 text-warning-400" />
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefreshRate}
            disabled={isRefreshing || exchangeRate.isLoading}
            className="p-1"
          >
            <motion.div
              animate={(isRefreshing || exchangeRate.isLoading) ? { rotate: 360 } : {}}
              transition={{ duration: 1, repeat: (isRefreshing || exchangeRate.isLoading) ? Infinity : 0, ease: "linear" }}
            >
              <RefreshCw className="w-4 h-4" />
            </motion.div>
          </Button>
        </div>
      </div>
      
      <div className="mt-2 text-xs text-gray-500">
        Updated {timeSinceUpdate < 1 ? 'just now' : `${timeSinceUpdate}m ago`} • {exchangeRate.source} Source
      </div>
    </Card>
  );
};
