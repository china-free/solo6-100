import { motion } from 'framer-motion';
import { Wind, Droplets, Sparkles, AlertTriangle } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { assessOverallRisk } from '../../engine/RiskSystem';

export const EquipmentPanel = () => {
  const { equipment, fermenterState, yeastPopulation, elapsedTime, actions } = useGameStore();

  const risk = yeastPopulation 
    ? assessOverallRisk(fermenterState, yeastPopulation, elapsedTime)
    : null;

  const toggleExhaustValve = () => {
    actions.updateEquipment({
      exhaustValve: {
        ...equipment.exhaustValve,
        open: !equipment.exhaustValve.open,
      },
    });
  };

  const toggleSugarDoser = () => {
    actions.updateEquipment({
      sugarDoser: {
        ...equipment.sugarDoser,
        active: !equipment.sugarDoser.active,
      },
    });
  };

  const toggleOxygenator = () => {
    actions.updateEquipment({
      oxygenator: {
        ...equipment.oxygenator,
        active: !equipment.oxygenator.active,
      },
    });
  };

  const updateExhaustFlow = (flow: number) => {
    actions.updateEquipment({
      exhaustValve: { ...equipment.exhaustValve, flow },
    });
  };

  const updateSugarRate = (rate: number) => {
    actions.updateEquipment({
      sugarDoser: { ...equipment.sugarDoser, rate },
    });
  };

  const updateOxygenRate = (rate: number) => {
    actions.updateEquipment({
      oxygenator: { ...equipment.oxygenator, rate },
    });
  };

  return (
    <div className="space-y-4">
      {risk && risk.warnings.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl border ${
            risk.isCritical 
              ? 'bg-red-900/30 border-red-500/50' 
              : 'bg-yellow-900/30 border-yellow-500/50'
          }`}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className={`w-5 h-5 mt-0.5 ${risk.isCritical ? 'text-red-400' : 'text-yellow-400'}`} />
            <div className="space-y-1">
              {risk.warnings.map((warning, index) => (
                <p key={index} className="text-sm text-slate-200">
                  {warning}
                </p>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className={`bg-slate-800/80 rounded-xl p-4 border transition-colors ${
            equipment.exhaustValve.open 
              ? 'border-cyan-500/50' 
              : 'border-slate-700/50'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Wind className={`w-5 h-5 ${equipment.exhaustValve.open ? 'text-cyan-400' : 'text-slate-400'}`} />
              <span className="text-white font-medium">排气阀</span>
            </div>
            <button
              onClick={toggleExhaustValve}
              className={`w-14 h-7 rounded-full relative transition-colors ${
                equipment.exhaustValve.open ? 'bg-cyan-500' : 'bg-slate-600'
              }`}
            >
              <motion.div
                className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-lg"
                animate={{ left: equipment.exhaustValve.open ? 32 : 2 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            </button>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">压力</span>
              <span className={`font-mono ${fermenterState.pressure > 1.5 ? 'text-red-400' : 'text-cyan-400'}`}>
                {fermenterState.pressure.toFixed(2)} atm
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">流速</span>
              <span className="font-mono text-white">
                {(equipment.exhaustValve.flow * 100).toFixed(0)}%
              </span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.1"
              value={equipment.exhaustValve.flow}
              onChange={(e) => updateExhaustFlow(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
            <p className="text-xs text-slate-500">
              释放CO2防止罐内压力过高
            </p>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className={`bg-slate-800/80 rounded-xl p-4 border transition-colors ${
            equipment.sugarDoser.active 
              ? 'border-emerald-500/50' 
              : 'border-slate-700/50'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Droplets className={`w-5 h-5 ${equipment.sugarDoser.active ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span className="text-white font-medium">补糖设备</span>
            </div>
            <button
              onClick={toggleSugarDoser}
              className={`w-14 h-7 rounded-full relative transition-colors ${
                equipment.sugarDoser.active ? 'bg-emerald-500' : 'bg-slate-600'
              }`}
            >
              <motion.div
                className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-lg"
                animate={{ left: equipment.sugarDoser.active ? 32 : 2 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            </button>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">糖度</span>
              <span className="font-mono text-emerald-400">
                {fermenterState.sugarConcentration.toFixed(1)} g/L
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">速率</span>
              <span className="font-mono text-white">
                {equipment.sugarDoser.rate.toFixed(1)} g/L/s
              </span>
            </div>
            <input
              type="range"
              min="0.5"
              max="5"
              step="0.5"
              value={equipment.sugarDoser.rate}
              onChange={(e) => updateSugarRate(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <p className="text-xs text-slate-500">
              补充糖分提高最终酒精度
            </p>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className={`bg-slate-800/80 rounded-xl p-4 border transition-colors ${
            equipment.oxygenator.active 
              ? 'border-sky-500/50' 
              : 'border-slate-700/50'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className={`w-5 h-5 ${equipment.oxygenator.active ? 'text-sky-400' : 'text-slate-400'}`} />
              <span className="text-white font-medium">充氧设备</span>
            </div>
            <button
              onClick={toggleOxygenator}
              className={`w-14 h-7 rounded-full relative transition-colors ${
                equipment.oxygenator.active ? 'bg-sky-500' : 'bg-slate-600'
              }`}
            >
              <motion.div
                className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-lg"
                animate={{ left: equipment.oxygenator.active ? 32 : 2 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            </button>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">溶氧</span>
              <span className={`font-mono ${fermenterState.oxygenLevel < 1 ? 'text-red-400' : 'text-sky-400'}`}>
                {fermenterState.oxygenLevel.toFixed(1)} mg/L
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">速率</span>
              <span className="font-mono text-white">
                {equipment.oxygenator.rate.toFixed(1)} mg/L/s
              </span>
            </div>
            <input
              type="range"
              min="0.5"
              max="3"
              step="0.5"
              value={equipment.oxygenator.rate}
              onChange={(e) => updateOxygenRate(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-500"
            />
            <p className="text-xs text-slate-500">
              初期充氧促进酵母繁殖
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
