import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { HistoryPoint } from '../../types';

interface TrendChartProps {
  data: HistoryPoint[];
  metrics?: ('temperature' | 'ph' | 'sugar' | 'alcohol' | 'oxygen' | 'yeastCount')[];
  height?: number;
}

const metricConfig = {
  temperature: { color: '#F59E0B', label: '温度 (°C)', key: 'temperature' },
  ph: { color: '#8B5CF6', label: 'pH', key: 'ph' },
  sugar: { color: '#10B981', label: '糖分 (g/L)', key: 'sugar' },
  alcohol: { color: '#3B82F6', label: '酒精 (%)', key: 'alcohol' },
  oxygen: { color: '#06B6D4', label: '氧气 (mg/L)', key: 'oxygen' },
  yeastCount: { color: '#EC4899', label: '酵母 (×10⁶/mL)', key: 'yeastCount' },
};

export const TrendChart = ({ 
  data, 
  metrics = ['temperature', 'sugar', 'alcohol'],
  height = 200 
}: TrendChartProps) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800/95 border border-slate-600 rounded-lg p-3 shadow-xl">
          <p className="text-slate-400 text-xs mb-2">时间: {formatTime(label)}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value.toFixed(2)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const displayData = data.length > 0 ? data : [{
    time: 0,
    temperature: 0,
    ph: 0,
    sugar: 0,
    alcohol: 0,
    oxygen: 0,
    yeastCount: 0,
  }];

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={displayData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis 
            dataKey="time" 
            tickFormatter={formatTime}
            stroke="#64748B"
            tick={{ fill: '#94A3B8', fontSize: 10 }}
          />
          <YAxis 
            stroke="#64748B"
            tick={{ fill: '#94A3B8', fontSize: 10 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            wrapperStyle={{ fontSize: '11px', color: '#94A3B8' }}
          />
          {metrics.map((metric) => (
            <Line
              key={metric}
              type="monotone"
              dataKey={metricConfig[metric].key}
              name={metricConfig[metric].label}
              stroke={metricConfig[metric].color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
