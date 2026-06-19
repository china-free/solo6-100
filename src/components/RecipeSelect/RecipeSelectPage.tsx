import { useState } from 'react';
import { motion } from 'framer-motion';
import { Beer, Wine, ChevronRight, FlaskConical, Info } from 'lucide-react';
import { recipes } from '../../data/recipes';
import { yeastStrains } from '../../data/yeastStrains';
import { Recipe, YeastStrain } from '../../types';
import { useGameStore } from '../../store/useGameStore';

type TabType = 'beer' | 'wine';

export const RecipeSelectPage = () => {
  const [activeTab, setActiveTab] = useState<TabType>('beer');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [selectedYeast, setSelectedYeast] = useState<YeastStrain | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  
  const { actions } = useGameStore();

  const filteredRecipes = recipes.filter(r => r.type === activeTab);
  const filteredYeasts = yeastStrains.filter(y => 
    activeTab === 'beer' ? y.type !== 'wine' : y.type === 'wine'
  );

  const handleStartBrewing = () => {
    if (selectedRecipe && selectedYeast) {
      actions.startBrewing(selectedRecipe, selectedYeast);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="text-5xl font-bold text-white mb-3 tracking-tight">
            🍺 精酿酿酒模拟器
          </h1>
          <p className="text-slate-400 text-lg">
            掌控微生物代谢，酿造属于你的完美佳酿
          </p>
        </motion.div>

        <div className="flex justify-center gap-4 mb-8">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setActiveTab('beer'); setSelectedRecipe(null); setSelectedYeast(null); }}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'beer'
                ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/30'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            <Beer className="w-5 h-5" />
            精酿啤酒
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setActiveTab('wine'); setSelectedRecipe(null); setSelectedYeast(null); }}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'wine'
                ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/30'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            <Wine className="w-5 h-5" />
            精品葡萄酒
          </motion.button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-amber-400" />
              选择配方
            </h2>
            <div className="space-y-4">
              {filteredRecipes.map((recipe) => (
                <motion.div
                  key={recipe.id}
                  variants={itemVariants}
                  whileHover={{ scale: 1.02, x: 5 }}
                  onClick={() => setSelectedRecipe(recipe)}
                  className={`p-5 rounded-xl cursor-pointer transition-all border-2 ${
                    selectedRecipe?.id === recipe.id
                      ? 'bg-gradient-to-r from-amber-500/20 to-amber-600/10 border-amber-500 shadow-lg shadow-amber-500/20'
                      : 'bg-slate-800/60 border-transparent hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white mb-1">{recipe.name}</h3>
                      <p className="text-slate-400 text-sm mb-3">{recipe.description}</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="px-2 py-1 bg-slate-700/50 rounded text-xs text-slate-300">
                          目标酒精度: {recipe.targetAlcohol}%
                        </span>
                        <span className="px-2 py-1 bg-slate-700/50 rounded text-xs text-slate-300">
                          初始糖度: {recipe.initialSugar}g/L
                        </span>
                        <span 
                          className="px-2 py-1 rounded text-xs text-white"
                          style={{ backgroundColor: recipe.baseColor + '40' }}
                        >
                          风味: {recipe.targetFlavor.slice(0, 15)}...
                        </span>
                      </div>
                    </div>
                    {selectedRecipe?.id === recipe.id && (
                      <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center">
                        <ChevronRight className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-purple-400" />
              选择酵母菌株
            </h2>
            <div className="space-y-4">
              {filteredYeasts.map((yeast) => (
                <motion.div
                  key={yeast.id}
                  variants={itemVariants}
                  whileHover={{ scale: 1.02, x: 5 }}
                  onClick={() => setSelectedYeast(yeast)}
                  className={`p-5 rounded-xl cursor-pointer transition-all border-2 ${
                    selectedYeast?.id === yeast.id
                      ? 'bg-gradient-to-r from-purple-500/20 to-purple-600/10 border-purple-500 shadow-lg shadow-purple-500/20'
                      : 'bg-slate-800/60 border-transparent hover:border-slate-600'
                  } ${
                    selectedRecipe?.recommendedYeast.includes(yeast.id)
                      ? 'ring-2 ring-green-500/50'
                      : ''
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-semibold text-white">{yeast.name}</h3>
                        {selectedRecipe?.recommendedYeast.includes(yeast.id) && (
                          <span className="px-2 py-0.5 bg-green-500/20 text-green-400 rounded text-xs">
                            推荐
                          </span>
                        )}
                      </div>
                      <p className="text-slate-400 text-sm mb-3">{yeast.description}</p>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="text-slate-500">最适温度</span>
                          <p className="text-slate-300 font-medium">{yeast.optimalTemp.min}-{yeast.optimalTemp.max}°C</p>
                        </div>
                        <div>
                          <span className="text-slate-500">酒精耐受</span>
                          <p className="text-slate-300 font-medium">{yeast.alcoholTolerance}%</p>
                        </div>
                        <div>
                          <span className="text-slate-500">发酵度</span>
                          <p className="text-slate-300 font-medium">{yeast.attenuation}%</p>
                        </div>
                      </div>
                    </div>
                    {selectedYeast?.id === yeast.id && (
                      <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                        <ChevronRight className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-10 flex flex-col items-center"
        >
          <button
            onClick={() => setShowInfo(!showInfo)}
            className="flex items-center gap-2 text-slate-400 hover:text-white mb-4 transition-colors"
          >
            <Info className="w-4 h-4" />
            {showInfo ? '隐藏游戏说明' : '查看游戏说明'}
          </button>

          {showInfo && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-slate-800/80 rounded-xl p-5 mb-6 max-w-2xl text-sm text-slate-300"
            >
              <h4 className="text-white font-semibold mb-3">🎮 游戏玩法说明</h4>
              <ul className="space-y-2">
                <li>• <span className="text-amber-400">适应期</span>：酵母适应新环境，此阶段没有明显发酵活动</li>
                <li>• <span className="text-cyan-400">有氧繁殖</span>：酵母消耗氧气和糖分大量繁殖，此阶段需要充氧</li>
                <li>• <span className="text-amber-400">无氧发酵</span>：酵母在缺氧环境下将糖分转化为酒精和CO2</li>
                <li>• <span className="text-green-400">稳定期</span>：糖分耗尽，发酵接近完成</li>
                <li>• 控制<span className="text-yellow-400">温度</span>在酵母最佳范围内，获得理想风味</li>
                <li>• 适时打开<span className="text-cyan-400">排气阀</span>释放CO2，防止压力过高</li>
                <li>• 注意<span className="text-red-400">杂菌污染</span>，保持卫生控制</li>
              </ul>
            </motion.div>
          )}

          <motion.button
            whileHover={selectedRecipe && selectedYeast ? { scale: 1.05 } : {}}
            whileTap={selectedRecipe && selectedYeast ? { scale: 0.95 } : {}}
            onClick={handleStartBrewing}
            disabled={!selectedRecipe || !selectedYeast}
            className={`px-12 py-4 rounded-xl text-lg font-bold transition-all ${
              selectedRecipe && selectedYeast
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/40 hover:shadow-amber-500/60'
                : 'bg-slate-700 text-slate-500 cursor-not-allowed'
            }`}
          >
            {selectedRecipe && selectedYeast ? '开始酿造 🍻' : '请选择配方和酵母'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};
