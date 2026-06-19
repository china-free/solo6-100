import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Thermometer, Minus, Plus, Snowflake, Flame } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

export const TemperatureControl = () => {
  const { fermenterState, equipment, actions, yeastPopulation } = useGameStore();
  const targetTemp = fermenterState.targetTemperature;
  const currentTemp = fermenterState.temperature;
  
  const yeast = yeastPopulation;
  const optimalTemp = yeast?.strain.optimalTemp;

  useEffect(() => {
    const tempDiff = targetTemp - currentTemp;
    const deadBand = 0.3;
    
    if (tempDiff > deadBand) {
      const power = Math.min(1, Math.abs(tempDiff) / 5);
      actions.updateEquipment({
        heatingElement: { active: true, power },
        coolingJacket: { active: false, power: 0 },
      });
    } else if (tempDiff < -deadBand) {
      const power = Math.min(1, Math.abs(tempDiff) / 5);
      actions.updateEquipment({
        heatingElement: { active: false, power: 0 },
        coolingJacket: { active: true, power },
      });
    } else {
      actions.updateEquipment({
        heatingElement: { active: false, power: 0 },
        coolingJacket: { active: false, power: 0 },
      });
    }
  }, [targetTemp, currentTemp, actions]);

  const handleTempChange = (delta: number) => {
    const newTemp = Math.max(5, Math.min(35, targetTemp + delta));
    actions.setTargetTemperature(newTemp);
  };

  const getStatusColor = () => {
    if (!optimalTemp) return 'text-slate-400';
    if (currentTemp < optimalTemp.min - 2 || currentTemp > optimalTemp.max + 2) return 'text-red-400';
    if (currentTemp < optimalTemp.min || currentTemp > optimalTemp.max) return 'text-yellow-400';
    return 'text-green-400';
  };

  return (
    <div className="bg-slate-800/80 rounded-xl p-5 border border-slate-700/50">
      <div className="flex items-center gap-2 mb-4">
        <Thermometer className="w-5 h-5 text-amber-500" />
        <h3 className="text-lg font-semibold text-white">温度控制</h3>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-slate-400 text-sm">当前温度</span>
          <span className={`font-mono text-2xl font-bold ${getStatusColor()}`}>
            {currentTemp.toFixed(1)}°C
          </span>
        </div>

        {optimalTemp && (
          <div className="text-xs text-slate-500 text-center">
            最佳范围: {optimalTemp.min}°C - {optimalTemp.max}°C
          </div>
        )}

        <div className="flex items-center justify-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleTempChange(-0.5)}
            className="w-12 h-12 rounded-full bg-slate-700 hover:bg-blue-600 text-white flex items-center justify-center transition-colors shadow-lg"
          >
            <Minus className="w-6 h-6" />
          </motion.button>

          <div className="text-center">
            <div className="text-slate-400 text-xs mb-1">目标温度</div>
            <div className="font-mono text-3xl font-bold text-amber-400">
              {targetTemp.toFixed(1)}°C
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleTempChange(0.5)}
            className="w-12 h-12 rounded-full bg-slate-700 hover:bg-red-600 text-white flex items-center justify-center transition-colors shadow-lg"
          >
            <Plus className="w-6 h-6" />
          </motion.button>
        </div>

        <div className="relative h-2 bg-slate-700 rounded-full mt-2">
          {optimalTemp && (
            <div
              className="absolute h-full bg-green-500/30 rounded-full"
              style={{
                left: `${((optimalTemp.min - 5) / 30) * 100}%`,
                width: `${((optimalTemp.max - optimalTemp.min) / 30) * 100}%`,
              }}
            />
          )}
          <motion.div
            className="absolute w-4 h-4 -top-1 bg-amber-500 rounded-full shadow-lg border-2 border-white"
            style={{
              left: `${((targetTemp - 5) / 30) * 100}%`,
              transform: 'translateX(-50%)',
            }}
          />
          <motion.div
            className="absolute w-3 h-3 -top-0.5 bg-white rounded-full"
            style={{
              left: `${((currentTemp - 5) / 30) * 100}%`,
              transform: 'translateX(-50%)',
            }}
          />
        </div>

        <div className="flex justify-between text-xs text-slate-500">
          <span>5°C</span>
          <span>20°C</span>
          <span>35°C</span>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-700/50">
          <div className="text-xs text-slate-500 mb-2">设备状态</div>
          <div className="flex gap-3">
            <div className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm transition-all ${
              equipment.coolingJacket.active 
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50' 
                : 'bg-slate-700/50 text-slate-500 border border-slate-600/50'
            }`}>
              <Snowflake className="w-4 h-4" />
              <span>制冷 {equipment.coolingJacket.active ? `${Math.round(equipment.coolingJacket.power * 100)}%` : '关闭'}</span>
            </div>
            <div className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm transition-all ${
              equipment.heatingElement.active 
                ? 'bg-red-500/20 text-red-400 border border-red-500/50' 
                : 'bg-slate-700/50 text-slate-500 border border-slate-600/50'
            }`}>
              <Flame className="w-4 h-4" />
              <span>加热 {equipment.heatingElement.active ? `${Math.round(equipment.heatingElement.power * 100)}%` : '关闭'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
