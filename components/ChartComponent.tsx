// components/ChartComponent.tsx
import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { ChartDataPoint } from '../types';

interface ChartComponentProps {
  data: ChartDataPoint[];
  type: 'bar' | 'pie';
  title: string;
  xDataKey?: string;
  yDataKey?: string;
  fillColor?: string;
  pieColors?: string[];
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#a4de6c', '#d0ed57']; // Default vivid colors

const ChartComponent: React.FC<ChartComponentProps> = ({
  data,
  type,
  title,
  xDataKey = 'name',
  yDataKey = 'value',
  fillColor = '#8884d8', // A purple tone
  pieColors = COLORS,
}) => {
  return (
    <div className="bg-[#252538] rounded-lg shadow p-4 md:p-6 h-80 flex flex-col border border-gray-700">
      <h3 className="text-lg font-semibold mb-4 text-purple-300">{title}</h3>
      <ResponsiveContainer width="100%" height="100%">
        {type === 'bar' ? (
          <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" /> {/* Darker grid lines */}
            <XAxis dataKey={xDataKey} stroke="#9ca3af" tick={{ fill: '#d1d5db' }} /> {/* Light text for labels */}
            <YAxis stroke="#9ca3af" tick={{ fill: '#d1d5db' }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#2d3748', border: '1px solid #4a5568', borderRadius: '4px', color: '#e2e8f0' }} /* Darker tooltip */
              labelStyle={{ color: '#cbd5e0' }}
              itemStyle={{ color: '#e2e8f0' }}
            />
            <Legend wrapperStyle={{ paddingTop: '10px', color: '#cbd5e0' }} /> {/* Light text for legend */}
            <Bar dataKey={yDataKey} fill={fillColor} name={title} />
          </BarChart>
        ) : (
          <PieChart>
            <Pie
              data={data}
              dataKey={yDataKey}
              nameKey={xDataKey}
              cx="50%"
              cy="50%"
              outerRadius={80}
              fill={fillColor}
              label={({ name, percent }) =>
                `${name} ${(percent * 100).toFixed(0)}%`
              }
              labelLine={false}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ backgroundColor: '#2d3748', border: '1px solid #4a5568', borderRadius: '4px', color: '#e2e8f0' }}
              labelStyle={{ color: '#cbd5e0' }}
              itemStyle={{ color: '#e2e8f0' }}
            />
            <Legend wrapperStyle={{ paddingTop: '10px', color: '#cbd5e0' }} />
          </PieChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};

export default ChartComponent;