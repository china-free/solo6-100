import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, FastForward, Clock } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { FermenterTank } from '../components/Fermenter/FermenterTank';
import { ProgressBar } from '../components/Dashboard/ProgressBar';
import { GaugeMeter } from '../components/Dashboard/GaugeMeter';
import { TrendChart } from '../components/Dashboard/TrendChart';
import { TemperatureControl } from '../components/Controls/TemperatureControl';
import { EquipmentPanel } from '../components/Controls/EquipmentPanel';
import { YeastInfoPanel } from '../components/YeastPanel/YeastInfoPanel';
import { FlavorProfilePanel } from '../components/FlavorPanel/FlavorProfilePanel';

export const GamePage = () => {
  const {
    fermenterState,
    yeastPopulation,
    equipment,
    flavorProfile,
    history,
    elapsedTime,
    isPaused,
    timeScale,
    currentRecipe,
    actions,
  } = useGameStore();

  const animationRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  const [activeChart, setActiveChart] = useState<'main' | 'yeast'>('main');

  useEffect(() => {
    const animate = (currentTime: number) => {
      if (lastTimeRef.current === 0) {
        lastTimeRef.current = currentTime;
      }

      const deltaTime = (currentTime - lastTimeRef.current) / 1000;
      lastTimeRef.current = currentTime;

      if (deltaTime < 0.1) {
        actions.tick(deltaTime);
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [actions]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const yeast = yeastPopulation;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl lg:text-3xl font-bold text-white">
              🍺 {currentRecipe?.name || '精酿酿酒模拟器'}
            </h1>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded-lg">
              <Clock className="w-4 h-4 text-slate-400" />
              <span className="font-mono text-lg text-amber-400">
                {formatTime(elapsedTime)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-800 rounded-lg p-1">
              {[1, 2, 5, 10].map((scale) => (
                <button
                  key={scale}
                  onClick={() => actions.setTimeScale(scale)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                    timeScale === scale
                      ? 'bg-amber-500 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  {scale}x
                </button>
              ))}
            </div>

            <button
              onClick={isPaused ? actions.resumeGame : actions.pauseGame}
              className={`p-2.5 rounded-lg transition-all ${
                isPaused
                  ? 'bg-green-500 hover:bg-green-600'
                  : 'bg-amber-500 hover:bg-amber-600'
              } text-white`}
            >
              {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
            </button>

            <button
              onClick={() => {
                if (confirm('确定要重新开始吗？当前酿造进度将丢失。')) {
                  actions.resetGame();
                }
              }}
              className="p-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition-all"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {isPaused && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 bg-amber-500/20 border border-amber-500/50 rounded-lg text-center"
          >
            <span className="text-amber-400 font-medium">⏸️ 游戏已暂停</span>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <FermenterTank
              fermenter={fermenterState}
              yeast={yeastPopulation}
              elapsedTime={elapsedTime}
            />
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="bg-slate-800/80 rounded-xl p-5 border border-slate-700/50">
              <h3 className="text-lg font-semibold text-white mb-4">⚗️ 实时参数监控</h3>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-6">
                <GaugeMeter
                  label="温度"
                  value={fermenterState.temperature}
                  min={0}
                  max={40}
                  unit="°C"
                  optimalRange={yeast?.strain.optimalTemp}
                  size={130}
                />
                
                <GaugeMeter
                  label="pH值"
                  value={fermenterState.ph}
                  min={2.5}
                  max={7}
                  unit=""
                  optimalRange={yeast?.strain.optimalPh}
                  size={130}
                />
                
                <GaugeMeter
                  label="酒精度"
                  value={fermenterState.alcoholConcentration}
                  min={0}
                  max={20}
                  unit="%"
                  size={130}
                />
              </div>

              <div className="space-y-4">
                <ProgressBar
                  label="糖分浓度"
                  value={fermenterState.sugarConcentration}
                  max={250}
                  unit="g/L"
                  color="#10B981"
                />
                
                <ProgressBar
                  label="氧气含量"
                  value={fermenterState.oxygenLevel}
                  max={10}
                  unit="mg/L"
                  color="#06B6D4"
                />
                
                <ProgressBar
                  label="CO₂压力"
                  value={fermenterState.pressure}
                  max={2.5}
                  unit="atm"
                  color="#8B5CF6"
                />
              </div>
            </div>

            <div className="bg-slate-800/80 rounded-xl p-5 border border-slate-700/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">📈 发酵趋势图</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveChart('main')}
                    className={`px-3 py-1 rounded text-sm transition-all ${
                      activeChart === 'main'
                        ? 'bg-amber-500 text-white'
                        : 'bg-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    主要参数
                  </button>
                  <button
                    onClick={() => setActiveChart('yeast')}
                    className={`px-3 py-1 rounded text-sm transition-all ${
                      activeChart === 'yeast'
                        ? 'bg-amber-500 text-white'
                        : 'bg-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    酵母活性
                  </button>
                </div>
              </div>
              
              {activeChart === 'main' ? (
                <TrendChart
                  data={history}
                  metrics={['temperature', 'sugar', 'alcohol']}
                  height={220}
                />
              ) : (
                <TrendChart
                  data={history}
                  metrics={['yeastCount', 'oxygen']}
                  height={220}
                />
              )}
            </div>

            <EquipmentPanel />
          </div>

          <div className="lg:col-span-3 space-y-6">
            <TemperatureControl />
            <YeastInfoPanel />
            <FlavorProfilePanel />
          </div>
        </div>
      </div>
    </div>
  );
};
