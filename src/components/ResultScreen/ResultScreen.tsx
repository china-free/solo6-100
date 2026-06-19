import { motion } from 'framer-motion';
import { Trophy, XCircle, RotateCcw, Grape, Sparkles, Thermometer, Droplets, AlertTriangle } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts';

const qualityInfo = {
  masterpiece: { label: '大师杰作', color: '#FFD700', bg: 'bg-yellow-500/20', border: 'border-yellow-500/50' },
  excellent: { label: '优秀', color: '#10B981', bg: 'bg-green-500/20', border: 'border-green-500/50' },
  good: { label: '良好', color: '#3B82F6', bg: 'bg-blue-500/20', border: 'border-blue-500/50' },
  fair: { label: '一般', color: '#F59E0B', bg: 'bg-yellow-500/20', border: 'border-yellow-500/50' },
  poor: { label: '失败', color: '#EF4444', bg: 'bg-red-500/20', border: 'border-red-500/50' },
};

const flavorLabels: Record<string, string> = {
  esters: '酯类',
  phenols: '酚类',
  higherAlcohols: '高级醇',
  diacetyl: '双乙酰',
  sulfurCompounds: '硫化物',
  acidity: '酸度',
};

export const ResultScreen = () => {
  const { result, currentRecipe, actions } = useGameStore();

  if (!result) return null;

  const quality = qualityInfo[result.quality];

  const radarData = Object.entries(result.flavorProfile).map(([key, value]) => ({
    subject: flavorLabels[key] || key,
    A: value,
    fullMark: 100,
  }));

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hrs}小时${mins}分钟`;
  };

  const getFlavorComment = () => {
    const { esters, phenols, sulfurCompounds, diacetyl } = result.flavorProfile;
    const comments: string[] = [];
    
    if (esters > 60) comments.push('果香浓郁');
    else if (esters > 30) comments.push('果香适中');
    else comments.push('果香清淡');
    
    if (phenols > 50) comments.push('香料气息明显');
    
    if (sulfurCompounds > 40) comments.push('有不良硫化物气味');
    if (diacetyl > 30) comments.push('黄油味过重');
    
    return comments.join('，');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-4xl w-full"
      >
        <div className={`bg-slate-800/90 rounded-2xl border-2 ${quality.border} overflow-hidden shadow-2xl`}>
          <div className={`${quality.bg} p-8 text-center border-b border-slate-700`}>
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex justify-center mb-4"
            >
              {result.success ? (
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center shadow-lg">
                  <Trophy className="w-10 h-10 text-white" />
                </div>
              ) : (
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center shadow-lg">
                  <XCircle className="w-10 h-10 text-white" />
                </div>
              )}
            </motion.div>

            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-4xl font-bold text-white mb-2"
            >
              {result.success ? '酿造完成！' : '酿造失败'}
            </motion.h1>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex items-center justify-center gap-3"
            >
              <span 
                className="px-4 py-1 rounded-full text-lg font-bold"
                style={{ backgroundColor: quality.color + '30', color: quality.color }}
              >
                {quality.label}
              </span>
              <span className="text-2xl font-mono text-white">
                评分: <span style={{ color: quality.color }}>{result.flavorScore}</span>/100
              </span>
            </motion.div>
          </div>

          {result.failureReason && (
            <div className="p-4 bg-red-900/30 border-b border-red-500/30">
              <div className="flex items-center gap-2 text-red-400">
                <AlertTriangle className="w-5 h-5" />
                <span>{result.failureReason}</span>
              </div>
            </div>
          )}

          <div className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Grape className="w-5 h-5 text-pink-400" />
                  成品数据
                </h3>

                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-slate-700/50 rounded-lg">
                    <div className="flex items-center gap-2 text-slate-300">
                      <Droplets className="w-4 h-4 text-blue-400" />
                      酒精度
                    </div>
                    <span className="font-mono text-xl font-bold text-blue-400">
                      {result.alcoholContent.toFixed(1)}%
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-slate-700/50 rounded-lg">
                    <div className="flex items-center gap-2 text-slate-300">
                      <Thermometer className="w-4 h-4 text-amber-400" />
                      发酵时间
                    </div>
                    <span className="font-mono text-xl font-bold text-amber-400">
                      {formatTime(result.fermentationTime)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-slate-700/50 rounded-lg">
                    <div className="flex items-center gap-2 text-slate-300">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      风味评价
                    </div>
                    <span className="text-slate-300 text-sm">
                      {getFlavorComment()}
                    </span>
                  </div>
                </div>

                {currentRecipe && (
                  <div className="mt-6 p-4 bg-slate-700/30 rounded-lg">
                    <h4 className="text-slate-400 text-sm mb-2">配方信息</h4>
                    <p className="text-white font-medium">{currentRecipe.name}</p>
                    <p className="text-slate-400 text-sm mt-1">{currentRecipe.targetFlavor}</p>
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-400" />
                  风味分析
                </h3>

                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                      <PolarGrid stroke="#475569" />
                      <PolarAngleAxis 
                        dataKey="subject" 
                        tick={{ fill: '#94A3B8', fontSize: 11 }}
                      />
                      <PolarRadiusAxis 
                        angle={90} 
                        domain={[0, 100]} 
                        tick={{ fill: '#64748B', fontSize: 9 }}
                      />
                      <Radar
                        name="风味"
                        dataKey="A"
                        stroke={quality.color}
                        fill={quality.color}
                        fillOpacity={0.3}
                        strokeWidth={2}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-4">
                  {Object.entries(result.flavorProfile).map(([key, value]) => (
                    <div key={key} className="text-center p-2 bg-slate-700/30 rounded">
                      <div className="text-xs text-slate-500">{flavorLabels[key] || key}</div>
                      <div className="font-mono font-bold text-white">{value.toFixed(0)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-8 flex justify-center"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => actions.resetGame()}
                className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold rounded-xl shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-shadow"
              >
                <RotateCcw className="w-5 h-5" />
                再次酿造
              </motion.button>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
