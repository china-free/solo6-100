import { create } from 'zustand';
import {
  GameState,
  Recipe,
  YeastStrain,
  EquipmentState,
  FermenterState,
  YeastPopulation,
  FlavorProfile,
  HistoryPoint,
  GameResult,
} from '../types';
import { FermentationEngine } from '../engine/FermentationEngine';

const engine = new FermentationEngine();

const initialFermenterState: FermenterState = {
  temperature: 22,
  targetTemperature: 22,
  ph: 5.5,
  sugarConcentration: 0,
  alcoholConcentration: 0,
  oxygenLevel: 0,
  co2Level: 0,
  pressure: 0,
  volume: 0,
  color: '#FFFFFF',
  contaminationLevel: 0,
};

const initialEquipment: EquipmentState = {
  coolingJacket: { active: false, power: 0 },
  heatingElement: { active: false, power: 0 },
  exhaustValve: { open: false, flow: 0.5 },
  sugarDoser: { active: false, rate: 0 },
  oxygenator: { active: false, rate: 0 },
};

const initialFlavor: FlavorProfile = {
  esters: 0,
  phenols: 0,
  higherAlcohols: 0,
  diacetyl: 0,
  sulfurCompounds: 0,
  acidity: 0,
};

export const useGameStore = create<GameState>((set, get) => ({
  gamePhase: 'menu',
  timeScale: 1,
  elapsedTime: 0,
  isPaused: false,
  currentRecipe: null,
  fermenterState: initialFermenterState,
  yeastPopulation: null,
  equipment: initialEquipment,
  flavorProfile: initialFlavor,
  history: [],
  result: null,

  actions: {
    startBrewing: (recipe: Recipe, yeast: YeastStrain) => {
      engine.startBrewing(recipe, yeast);
      const state = get();
      set({
        gamePhase: 'brewing',
        currentRecipe: recipe,
        elapsedTime: 0,
        isPaused: false,
        result: null,
        yeastPopulation: {
          strain: yeast,
          count: 5,
          health: 95,
          activity: 10,
          phase: 'lag',
          aerobicRatio: 0,
        },
        fermenterState: {
          temperature: 22,
          targetTemperature: (yeast.optimalTemp.min + yeast.optimalTemp.max) / 2,
          ph: recipe.initialPh,
          sugarConcentration: recipe.initialSugar,
          alcoholConcentration: 0,
          oxygenLevel: 8,
          co2Level: 0,
          pressure: 0,
          volume: recipe.initialVolume,
          color: recipe.baseColor,
          contaminationLevel: 0,
        },
        equipment: initialEquipment,
        flavorProfile: initialFlavor,
        history: [],
      });
    },

    updateEquipment: (equipment: Partial<EquipmentState>) => {
      const newEquipment = { ...get().equipment, ...equipment };
      engine.setEquipment(newEquipment);
      set({ equipment: newEquipment });
    },

    setTargetTemperature: (temp: number) => {
      engine.setTargetTemperature(temp);
      set((state) => ({
        fermenterState: {
          ...state.fermenterState,
          targetTemperature: temp,
        },
      }));
    },

    pauseGame: () => set({ isPaused: true }),
    resumeGame: () => set({ isPaused: false }),

    setTimeScale: (scale: number) => set({ timeScale: scale }),

    resetGame: () => {
      engine.reset();
      set({
        gamePhase: 'menu',
        timeScale: 1,
        elapsedTime: 0,
        isPaused: false,
        currentRecipe: null,
        fermenterState: initialFermenterState,
        yeastPopulation: null,
        equipment: initialEquipment,
        flavorProfile: initialFlavor,
        history: [],
        result: null,
      });
    },

    tick: (deltaTime: number) => {
      const state = get();
      if (state.gamePhase !== 'brewing' || state.isPaused) return;

      const scaledDelta = deltaTime * state.timeScale;
      const result = engine.tick(scaledDelta);

      if (result.completed && result.result) {
        set({
          gamePhase: 'result',
          result: result.result,
        });
      }

      set({
        elapsedTime: engine.getElapsedTime(),
        fermenterState: result.fermenter,
        yeastPopulation: result.yeast as YeastPopulation,
        equipment: result.equipment,
        flavorProfile: result.flavor,
        history: result.history as HistoryPoint[],
      });
    },
  },
}));
