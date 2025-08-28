
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface EnergyChartProps {
  energy: number | null;
  cost: number | null;
}

export const EnergyChart: React.FC<EnergyChartProps> = ({ energy, cost }) => {
  const chartData = [
    { name: 'Energy', value: energy || 0, unit: 'kWh', fill: '#3b82f6' },
    { name: 'Cost', value: cost || 0, unit: '$', fill: '#10b981' },
  ];

  if (!energy && !cost) {
      return (
        <div className="flex items-center justify-center h-64 bg-slate-100 dark:bg-slate-700 rounded-lg">
            <p className="text-slate-500 dark:text-slate-400">Enter data to see the chart.</p>
        </div>
      );
  }

  return (
    <div style={{ width: '100%', height: 250 }}>
        <ResponsiveContainer>
            <BarChart
            data={chartData}
            margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
            >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.3)" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip
                formatter={(value: number, name: string, props) => [`${value.toFixed(2)} ${props.payload.unit}`, name]}
                cursor={{fill: 'rgba(200, 200, 200, 0.1)'}}
                contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: 'none', color: '#fff' }}
            />
            <Legend />
            <Bar dataKey="value" name="Value" />
            </BarChart>
        </ResponsiveContainer>
    </div>
  );
};
