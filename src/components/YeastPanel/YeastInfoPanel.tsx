import { motion } from 'framer-motion';
import { Bug, Activity, Heart, TrendingUp } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { ProgressBar } from '../Dashboard/ProgressBar';

export const YeastInfoPanel = () => {
  const { yeastPopulation } = useGameStore();
  const yeast = yeastPopulation;

  if (!yeast) {
    return (
      <div className="bg-slate-800/80 rounded-xl p-5 border border-slate-700/50">
        <div className="flex items-center gap-2 mb-4">
          <Bug className="w-5 h-5 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">酵母状态</h3>
        </div>
        <p className="text-slate-500 text-center py-8">等待接种酵母...</p>
      </div>
    );
  }

  const phaseInfo = {
    lag: { label: '适应期', color: 'text-blue-400', bg: 'bg-blue-500', desc: '酵母正在适应环境' },
    aerobic: { label: '有氧繁殖', color: 'text-cyan-400', bg: 'bg-cyan-500', desc: '消耗氧气快速繁殖' },
    anaerobic: { label: '无氧发酵', color: 'text-amber-400', bg: 'bg-amber-500', desc: '将糖分转化为酒精' },
    stationary: { label: '稳定期', color: 'text-green-400', bg: 'bg-green-500', desc: '发酵接近完成' },
    death: { label: '衰亡期', color: 'text-red-400', bg: 'bg-red-500', desc: '酵母开始死亡' },
  };

  const phase = phaseInfo[yeast.phase];

  return (
    <div className="bg-slate-800/80 rounded-xl p-5 border border-slate-700/50">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Bug className="w-5 h-5 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">酵母状态</h3>
        </div>
        <motion.div
          className={`px-3 py-1 rounded-full text-xs font-medium text-white ${phase.bg}`}
          animate={{ opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {phase.label}
        </motion.div>
      </div>

      <div className="mb-4 p-3 bg-slate-900/50 rounded-lg">
        <p className="text-white font-medium text-sm">{yeast.strain.name}</p>
        <p className="text-slate-400 text-xs mt-1">{yeast.strain.description}</p>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-2 bg-slate-900/50 rounded-lg">
            <div className="flex items-center justify-center gap-1 mb-1">
              <TrendingUp className="w-4 h-4 text-green-400" />
            </div>
            <div className="font-mono text-lg font-bold text-green-400">
              {yeast.count.toFixed(1)}
            </div>
            <div className="text-xs text-slate-500">×10⁶/mL</div>
          </div>
          
          <div className="text-center p-2 bg-slate-900/50 rounded-lg">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Activity className="w-4 h-4 text-amber-400" />
            </div>
            <div className="font-mono text-lg font-bold text-amber-400">
              {yeast.activity.toFixed(0)}%
            </div>
            <div className="text-xs text-slate-500">活跃度</div>
          </div>
          
          <div className="text-center p-2 bg-slate-900/50 rounded-lg">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Heart className="w-4 h-4 text-red-400" />
            </div>
            <div className="font-mono text-lg font-bold text-red-400">
              {yeast.health.toFixed(0)}%
            </div>
            <div className="text-xs text-slate-500">健康度</div>
          </div>
        </div>

        <ProgressBar
          label="菌群数量"
          value={yeast.count}
          max={200}
          unit="×10⁶/mL"
          color="#10B981"
        />
        
        <ProgressBar
          label="活跃度"
          value={yeast.activity}
          max={100}
          unit="%"
          color="#F59E0B"
        />
        
        <ProgressBar
          label="健康度"
          value={yeast.health}
          max={100}
          unit="%"
          color="#EF4444"
        />

        <div className="pt-3 border-t border-slate-700/50">
          <p className="text-sm text-slate-400 mb-3">代谢路径</p>
          <div className="relative h-6 bg-slate-900 rounded-full overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 to-cyan-400"
              initial={false}
              animate={{ width: `${yeast.aerobicRatio * 100}%` }}
              transition={{ duration: 0.5 }}
            />
            <div className="absolute inset-0 flex items-center justify-between px-3">
              <span className="text-xs font-medium text-white drop-shadow-lg">
                有氧 {Math.round(yeast.aerobicRatio * 100)}%
              </span>
              <span className="text-xs font-medium text-white drop-shadow-lg">
                无氧 {Math.round((1 - yeast.aerobicRatio) * 100)}%
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            {yeast.aerobicRatio > 0.6 
              ? '💨 充足氧气，酵母正在快速繁殖' 
              : yeast.aerobicRatio > 0.3 
                ? '⚗️ 氧气减少，开始同时进行有氧和无氧代谢'
                : '🍺 缺氧环境，全力发酵生产酒精'}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-700/50">
          <p className="text-sm text-slate-400 mb-2">菌株特性</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">酒精耐受</span>
              <span className="text-slate-300">{yeast.strain.alcoholTolerance}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">发酵度</span>
              <span className="text-slate-300">{yeast.strain.attenuation}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">絮凝性</span>
              <span className="text-slate-300">{yeast.strain.flocculation}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">最适温度</span>
              <span className="text-slate-300">{yeast.strain.optimalTemp.min}-{yeast.strain.optimalTemp.max}°C</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
