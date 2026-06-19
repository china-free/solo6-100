import { motion } from 'framer-motion';

interface ProgressBarProps {
  label: string;
  value: number;
  max: number;
  min?: number;
  unit?: string;
  color?: string;
  optimalRange?: { min: number; max: number };
  showValue?: boolean;
  vertical?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const ProgressBar = ({
  label,
  value,
  max,
  min = 0,
  unit = '',
  color = '#FF8F00',
  optimalRange,
  showValue = true,
  vertical = false,
  size = 'md',
}: ProgressBarProps) => {
  const percentage = ((value - min) / (max - min)) * 100;
  const clampedPercentage = Math.max(0, Math.min(100, percentage));
  
  const getStatusColor = () => {
    if (!optimalRange) return color;
    
    const { min: optMin, max: optMax } = optimalRange;
    if (value < optMin || value > optMax) {
      const distance = value < optMin ? optMin - value : value - optMax;
      const range = optMax - optMin;
      if (distance > range * 0.5) return '#EF4444';
      return '#F59E0B';
    }
    return color;
  };
  
  const sizeClasses = {
    sm: vertical ? 'w-4 h-32' : 'h-2',
    md: vertical ? 'w-6 h-40' : 'h-3',
    lg: vertical ? 'w-8 h-48' : 'h-4',
  };
  
  const displayValue = unit === '%' ? value.toFixed(1) : value.toFixed(2);

  return (
    <div className={`flex ${vertical ? 'flex-col items-center gap-2' : 'flex-col gap-2'} w-full`}>
      <div className="flex justify-between items-center w-full">
        <span className="text-slate-400 text-sm font-medium">{label}</span>
        {showValue && (
          <span className="font-mono text-sm font-bold" style={{ color: getStatusColor() }}>
            {displayValue}{unit}
          </span>
        )}
      </div>
      
      <div 
        className={`relative ${sizeClasses[size]} bg-slate-700/80 rounded-full overflow-hidden ${vertical ? 'w-full' : ''}`}
      >
        {optimalRange && (
          <div
            className="absolute bg-green-500/20"
            style={{
              left: vertical ? 0 : `${((optimalRange.min - min) / (max - min)) * 100}%`,
              bottom: vertical ? `${((optimalRange.min - min) / (max - min)) * 100}%` : 0,
              width: vertical ? '100%' : `${((optimalRange.max - optimalRange.min) / (max - min)) * 100}%`,
              height: vertical ? `${((optimalRange.max - optimalRange.min) / (max - min)) * 100}%` : '100%',
            }}
          />
        )}
        
        <motion.div
          className="absolute rounded-full"
          style={{
            backgroundColor: getStatusColor(),
            bottom: vertical ? 0 : 0,
            left: vertical ? 0 : 0,
            height: vertical ? '100%' : '100%',
            width: vertical ? '100%' : '100%',
          }}
          initial={vertical ? { height: 0 } : { width: 0 }}
          animate={vertical ? { height: `${clampedPercentage}%` } : { width: `${clampedPercentage}%` }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent" />
        </motion.div>
      </div>
    </div>
  );
};
