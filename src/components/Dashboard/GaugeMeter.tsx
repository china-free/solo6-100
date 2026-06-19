import { motion } from 'framer-motion';

interface GaugeMeterProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  optimalRange?: { min: number; max: number };
  warningRange?: { min: number; max: number };
  size?: number;
}

export const GaugeMeter = ({
  label,
  value,
  min,
  max,
  unit = '',
  optimalRange,
  warningRange,
  size = 160,
}: GaugeMeterProps) => {
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = Math.PI * radius;
  
  const percentage = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const offset = circumference * (1 - percentage / 100);
  
  const getColor = () => {
    if (warningRange && (value < warningRange.min || value > warningRange.max)) {
      return '#EF4444';
    }
    if (optimalRange && (value < optimalRange.min || value > optimalRange.max)) {
      return '#F59E0B';
    }
    return '#10B981';
  };
  
  const displayValue = value.toFixed(1);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size / 2 + 20 }}>
        <svg width={size} height={size / 2 + 10} style={{ overflow: 'visible' }}>
          <defs>
            <linearGradient id={`gauge-gradient-${label}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="50%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          
          <path
            d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
            fill="none"
            stroke="#334155"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          
          {optimalRange && (
            <path
              d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
              fill="none"
              stroke="#10B981"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={`${circumference} ${circumference * 2}`}
              strokeDashoffset={circumference * (1 - (optimalRange.max - optimalRange.min) / (max - min))}
              opacity={0.3}
              transform={`rotate(${-90 + ((optimalRange.min - min) / (max - min)) * 180}, ${size / 2}, ${size / 2})`}
            />
          )}
          
          <motion.path
            d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
            fill="none"
            stroke={getColor()}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference * 2}`}
            strokeDashoffset={offset}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
          
          <line
            x1={size / 2}
            y1={size / 2}
            x2={size / 2 + Math.cos((180 - percentage * 1.8) * Math.PI / 180) * (radius - 15)}
            y2={size / 2 + Math.sin((180 - percentage * 1.8) * Math.PI / 180) * (radius - 15)}
            stroke={getColor()}
            strokeWidth={2}
            strokeLinecap="round"
            style={{
              transformOrigin: `${size / 2}px ${size / 2}px`,
              transform: `rotate(${-90 + percentage * 1.8}deg)`,
            }}
          />
          
          <circle cx={size / 2} cy={size / 2} r={6} fill={getColor()} />
          
          <text x={size / 2} y={size / 2 + 30} textAnchor="middle" className="fill-slate-400 text-xs">
            {min}
          </text>
          <text x={size / 2} y={15} textAnchor="middle" className="fill-slate-400 text-xs">
            {max}
          </text>
        </svg>
        
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/3 text-center">
          <span className="font-mono text-2xl font-bold" style={{ color: getColor() }}>
            {displayValue}
          </span>
          <span className="text-slate-400 text-sm ml-1">{unit}</span>
        </div>
      </div>
      
      <span className="text-slate-300 font-medium text-sm">{label}</span>
    </div>
  );
};
