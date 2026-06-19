import { motion } from 'framer-motion';
import { Thermometer, AlertTriangle } from 'lucide-react';
import { FermenterState, YeastPopulation } from '../../types';
import { BubbleAnimation } from './BubbleAnimation';
import { assessOverallRisk } from '../../engine/RiskSystem';

interface FermenterTankProps {
  fermenter: FermenterState;
  yeast: YeastPopulation | null;
  elapsedTime: number;
}

export const FermenterTank = ({ fermenter, yeast, elapsedTime }: FermenterTankProps) => {
  const liquidHeight = fermenter.volume > 0 ? 80 : 0;
  const fermentationIntensity = yeast ? yeast.activity : 0;
  
  const risk = yeast 
    ? assessOverallRisk(fermenter, yeast, elapsedTime) 
    : { overallRisk: 0, isCritical: false };

  const getTemperatureColor = () => {
    if (!yeast) return 'text-gray-400';
    const { min, max } = yeast.strain.optimalTemp;
    if (fermenter.temperature < min - 3) return 'text-blue-400';
    if (fermenter.temperature > max + 3) return 'text-red-400';
    if (fermenter.temperature < min || fermenter.temperature > max) return 'text-yellow-400';
    return 'text-green-400';
  };

  const getPhaseLabel = () => {
    if (!yeast) return '待机中';
    switch (yeast.phase) {
      case 'lag': return '适应期';
      case 'aerobic': return '有氧繁殖';
      case 'anaerobic': return '无氧发酵';
      case 'stationary': return '稳定期';
      case 'death': return '衰亡期';
      default: return '未知';
    }
  };

  const getPhaseColor = () => {
    if (!yeast) return 'bg-gray-600';
    switch (yeast.phase) {
      case 'lag': return 'bg-blue-600';
      case 'aerobic': return 'bg-cyan-500';
      case 'anaerobic': return 'bg-amber-500';
      case 'stationary': return 'bg-green-500';
      case 'death': return 'bg-red-500';
      default: return 'bg-gray-600';
    }
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative w-64 h-96">
        <div className="absolute inset-0 rounded-t-[120px] rounded-b-3xl bg-gradient-to-b from-slate-400 via-slate-500 to-slate-600 shadow-2xl border-4 border-slate-300/50">
          <div className="absolute inset-2 rounded-t-[108px] rounded-b-2xl bg-gradient-to-br from-slate-300/20 to-transparent" />
          
          <div className="absolute left-6 right-6 top-16 bottom-16 rounded-2xl overflow-hidden border-4 border-slate-700/50 bg-slate-900/80">
            <div 
              className="absolute bottom-0 left-0 right-0 transition-all duration-1000 ease-out"
              style={{
                height: `${liquidHeight}%`,
                backgroundColor: fermenter.color,
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
              <div 
                className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-white/20 to-transparent"
                style={{
                  animation: fermentationIntensity > 20 ? 'shimmer 2s infinite' : 'none',
                }}
              />
              <BubbleAnimation intensity={fermentationIntensity} liquidHeight={liquidHeight} />
            </div>
            
            <div className="absolute top-2 left-2 right-2 flex justify-between text-xs text-white/60">
              <span>{fermenter.volume}L</span>
              <span>{formatTime(elapsedTime)}</span>
            </div>
          </div>
          
          <div className="absolute -right-3 top-1/3 w-6 h-20 bg-gradient-to-r from-slate-500 to-slate-600 rounded-r-lg border-2 border-slate-400/50">
            <div className="absolute inset-1 bg-gradient-to-r from-slate-700/50 to-transparent rounded-r" />
          </div>
          
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-16 h-8 bg-gradient-to-b from-slate-400 to-slate-500 rounded-t-lg border-2 border-slate-300/50">
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-gradient-to-b from-slate-300 to-slate-400 rounded-full border border-slate-200" />
          </div>
          
          <div className="absolute -bottom-4 left-4 right-4 h-6 bg-gradient-to-b from-slate-500 to-slate-600 rounded-b-xl border-2 border-t-0 border-slate-400/50" />
        </div>
        
        {risk.overallRisk > 30 && (
          <motion.div
            className="absolute -top-2 -right-2"
            animate={{
              scale: risk.isCritical ? [1, 1.2, 1] : 1,
            }}
            transition={{
              duration: 0.5,
              repeat: risk.isCritical ? Infinity : 0,
            }}
          >
            <div className={`p-2 rounded-full ${risk.isCritical ? 'bg-red-500' : 'bg-yellow-500'} shadow-lg`}>
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
          </motion.div>
        )}
      </div>
      
      <div className="mt-6 w-full max-w-xs space-y-3">
        <div className="flex items-center justify-between bg-slate-800/80 rounded-lg px-4 py-3">
          <div className="flex items-center gap-2">
            <Thermometer className={`w-5 h-5 ${getTemperatureColor()}`} />
            <span className="text-slate-300 text-sm">温度</span>
          </div>
          <span className={`font-mono text-lg font-bold ${getTemperatureColor()}`}>
            {fermenter.temperature.toFixed(1)}°C
          </span>
        </div>
        
        <div className="flex items-center justify-between bg-slate-800/80 rounded-lg px-4 py-3">
          <span className="text-slate-300 text-sm">代谢阶段</span>
          <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${getPhaseColor()} animate-pulse`} />
            <span className="text-white font-medium">{getPhaseLabel()}</span>
          </div>
        </div>
        
        {yeast && (
          <div className="flex items-center justify-between bg-slate-800/80 rounded-lg px-4 py-3">
            <span className="text-slate-300 text-sm">菌群数量</span>
            <span className="font-mono text-green-400 font-bold">
              {(yeast.count).toFixed(1)} ×10⁶/mL
            </span>
          </div>
        )}
        
        <div className="flex items-center justify-between bg-slate-800/80 rounded-lg px-4 py-3">
          <span className="text-slate-300 text-sm">污染程度</span>
          <div className="flex items-center gap-2">
            <div className="w-20 h-2 bg-slate-700 rounded-full overflow-hidden">
              <motion.div 
                className={`h-full ${fermenter.contaminationLevel > 60 ? 'bg-red-500' : fermenter.contaminationLevel > 30 ? 'bg-yellow-500' : 'bg-green-500'}`}
                initial={{ width: 0 }}
                animate={{ width: `${fermenter.contaminationLevel}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <span className={`font-mono text-sm ${fermenter.contaminationLevel > 60 ? 'text-red-400' : fermenter.contaminationLevel > 30 ? 'text-yellow-400' : 'text-green-400'}`}>
              {fermenter.contaminationLevel.toFixed(0)}%
            </span>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes shimmer {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};
