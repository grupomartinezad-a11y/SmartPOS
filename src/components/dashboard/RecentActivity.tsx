import React from 'react';
import { motion } from 'framer-motion';
import { 
  ShoppingCart, 
  Clock,
  DollarSign 
} from 'lucide-react';
import { Card } from '../ui/Card';
import { formatDistanceToNow } from 'date-fns';
import { SaleWithCashier } from '../../contexts/SaleContext';

interface RecentActivityProps {
  sales: SaleWithCashier[];
}

export const RecentActivity: React.FC<RecentActivityProps> = ({ sales }) => {
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
        <Clock className="w-5 h-5 text-gray-400" />
      </div>
      
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {sales.length > 0 ? sales.map((activity, index) => (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-start space-x-3 p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
          >
            <div className={`w-8 h-8 rounded-lg bg-success-600/20 flex items-center justify-center flex-shrink-0`}>
              <ShoppingCart className={`w-4 h-4 text-success-400`} />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className="text-sm text-white font-medium">New sale completed</p>
                <span className="text-sm text-success-400 font-medium">
                  ${activity.total_usd.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center space-x-2 mt-1">
                <p className="text-xs text-gray-400">{activity.profiles?.name || 'Unknown User'}</p>
                <span className="text-xs text-gray-500">•</span>
                <p className="text-xs text-gray-500">
                  {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                </p>
              </div>
            </div>
          </motion.div>
        )) : (
          <p className="text-gray-400 text-sm">No recent sales activity.</p>
        )}
      </div>
    </Card>
  );
};
