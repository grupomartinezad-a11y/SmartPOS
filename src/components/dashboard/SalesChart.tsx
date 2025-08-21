import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card } from '../ui/Card';
import { SaleWithCashier } from '../../contexts/SaleContext';
import { format, eachDayOfInterval, subDays } from 'date-fns';

interface SalesChartProps {
  sales: SaleWithCashier[];
}

export const SalesChart: React.FC<SalesChartProps> = ({ sales }) => {
  const last7Days = eachDayOfInterval({ start: subDays(new Date(), 6), end: new Date() });

  const data = last7Days.map(day => {
    const dayString = format(day, 'yyyy-MM-dd');
    const salesOnDay = sales.filter(s => format(new Date(s.created_at), 'yyyy-MM-dd') === dayString);
    return {
      date: format(day, 'MMM dd'),
      sales: salesOnDay.length,
      revenue: salesOnDay.reduce((sum, s) => sum + s.total_usd, 0),
    };
  });

  return (
    <Card>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-white">Sales Overview</h3>
        <p className="text-sm text-gray-400">Last 7 days performance</p>
      </div>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis 
              dataKey="date" 
              stroke="#9CA3AF"
              fontSize={12}
            />
            <YAxis 
              stroke="#9CA3AF"
              fontSize={12}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1F2937',
                border: '1px solid #374151',
                borderRadius: '8px',
                color: '#F3F4F6'
              }}
              formatter={(value: number, name: string) => [
                name === 'revenue' ? `$${value.toFixed(2)}` : value,
                name === 'revenue' ? 'Revenue' : 'Sales'
              ]}
            />
            <Line 
              type="monotone" 
              dataKey="revenue" 
              stroke="#3B82F6" 
              strokeWidth={3}
              dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#3B82F6', strokeWidth: 2 }}
            />
            <Line 
              type="monotone" 
              dataKey="sales" 
              stroke="#0EA5E9" 
              strokeWidth={2}
              dot={{ fill: '#0EA5E9', strokeWidth: 2, r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
