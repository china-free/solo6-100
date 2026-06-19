import { motion } from 'framer-motion';
import { Grape, Sparkles, Droplet, AlertCircle, Apple } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts';

const flavorDescriptions = {
  esters: { name: '酯类', icon: Apple, desc: '水果香气（香蕉、苹果、梨）', color: '#FF6B6B' },
  phenols: { name: '酚类', icon: Sparkles, desc: '香料和烟熏味（丁香、胡椒）', color: '#9B59B6' },
  higherAlcohols: { name: '高级醇', icon: Droplet, desc: '溶剂感和厚重感', color: '#3498DB' },
  diacetyl: { name: '双乙酰', icon: AlertCircle, desc: '黄油味（需控制在低水平）', color: '#F39C12' },
  sulfurCompounds: { name: '硫化物', icon: AlertCircle, desc: '臭鸡蛋味（不良风味）', color: '#E74C3C' },
  acidity: { name: '酸度', icon: Grape, desc: '酸度和清爽感', color: '#2ECC71' },
};

export const FlavorProfilePanel = () => {
  const { flavorProfile } = useGameStore();

  const radarData = Object.entries(flavorDescriptions).map(([key, info]) => ({
    subject: info.name,
    A: flavorProfile[key as keyof typeof flavorProfile],
    fullMark: 100,
  }));

  const getFlavorStatus = (value: number, key: string) => {
    if (key === 'diacetyl' || key === 'sulfurCompounds') {
      if (value > 50) return { status: '差', color: 'text-red-400', bg: 'bg-red-500/20' };
      if (value > 25) return { status: '一般', color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
      return { status: '良好', color: 'text-green-400', bg: 'bg-green-500/20' };
    }
    if (value > 70) return { status: '浓郁', color: 'text-purple-400', bg: 'bg-purple-500/20' };
    if (value > 40) return { status: '适中', color: 'text-green-400', bg: 'bg-green-500/20' };
    if (value > 15) return { status: '清淡', color: 'text-blue-400', bg: 'bg-blue-500/20' };
    return { status: '微弱', color: 'text-slate-400', bg: 'bg-slate-500/20' };
  };

  return (
    <div className="bg-slate-800/80 rounded-xl p-5 border border-slate-700/50">
      <div className="flex items-center gap-2 mb-4">
        <Grape className="w-5 h-5 text-pink-400" />
        <h3 className="text-lg font-semibold text-white">风味物质</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
              <PolarGrid stroke="#475569" />
              <PolarAngleAxis 
                dataKey="subject" 
                tick={{ fill: '#94A3B8', fontSize: 10 }}
              />
              <PolarRadiusAxis 
                angle={90} 
                domain={[0, 100]} 
                tick={{ fill: '#64748B', fontSize: 8 }}
              />
              <Radar
                name="风味"
                dataKey="A"
                stroke="#EC4899"
                fill="#EC4899"
                fillOpacity={0.3}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-3">
          {Object.entries(flavorDescriptions).map(([key, info]) => {
            const value = flavorProfile[key as keyof typeof flavorProfile];
            const status = getFlavorStatus(value, key);
            const Icon = info.icon;
            
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3 p-2 rounded-lg bg-slate-900/50"
              >
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${info.color}30` }}
                >
                  <Icon className="w-4 h-4" style={{ color: info.color }} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-white font-medium">{info.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${status.bg} ${status.color}`}>
                      {status.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: info.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${value}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                    <span className="text-xs font-mono text-slate-400 w-10 text-right">
                      {value.toFixed(0)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 truncate">{info.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 p-3 bg-slate-900/50 rounded-lg">
        <p className="text-xs text-slate-400">
          <span className="text-amber-400 font-medium">提示：</span>
          控制温度在最佳范围内可以促进理想风味物质的生成。
          高温会增加酯类和酚类，但也可能产生不良的硫化物。
          双乙酰和硫化物应尽量控制在低水平。
        </p>
      </div>
    </div>
  );
};
