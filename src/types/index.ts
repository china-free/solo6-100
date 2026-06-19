export interface FermenterState {
  temperature: number;
  targetTemperature: number;
  ph: number;
  sugarConcentration: number;
  alcoholConcentration: number;
  oxygenLevel: number;
  co2Level: number;
  pressure: number;
  volume: number;
  color: string;
  contaminationLevel: number;
}

export type YeastPhase = 'lag' | 'aerobic' | 'anaerobic' | 'stationary' | 'death';

export interface YeastStrain {
  id: string;
  name: string;
  type: 'ale' | 'lager' | 'wine';
  optimalTemp: { min: number; max: number };
  optimalPh: { min: number; max: number };
  alcoholTolerance: number;
  flocculation: number;
  attenuation: number;
  esterProduction: number;
  phenolProduction: number;
  diacetylProduction: number;
  description: string;
}

export interface YeastPopulation {
  strain: YeastStrain;
  count: number;
  health: number;
  activity: number;
  phase: YeastPhase;
  aerobicRatio: number;
}

export interface FlavorProfile {
  esters: number;
  phenols: number;
  higherAlcohols: number;
  diacetyl: number;
  sulfurCompounds: number;
  acidity: number;
}

export interface EquipmentState {
  coolingJacket: { active: boolean; power: number };
  heatingElement: { active: boolean; power: number };
  exhaustValve: { open: boolean; flow: number };
  sugarDoser: { active: boolean; rate: number };
  oxygenator: { active: boolean; rate: number };
}

export interface Recipe {
  id: string;
  name: string;
  type: 'beer' | 'wine';
  initialSugar: number;
  initialPh: number;
  initialVolume: number;
  baseColor: string;
  targetAlcohol: number;
  targetFlavor: string;
  recommendedYeast: string[];
  description: string;
}

export type GamePhase = 'menu' | 'brewing' | 'result';

export interface HistoryPoint {
  time: number;
  temperature: number;
  ph: number;
  sugar: number;
  alcohol: number;
  oxygen: number;
  yeastCount: number;
}

export interface GameResult {
  success: boolean;
  alcoholContent: number;
  flavorScore: number;
  quality: 'poor' | 'fair' | 'good' | 'excellent' | 'masterpiece';
  failureReason?: string;
  flavorProfile: FlavorProfile;
  fermentationTime: number;
}

export interface GameState {
  gamePhase: GamePhase;
  timeScale: number;
  elapsedTime: number;
  isPaused: boolean;
  currentRecipe: Recipe | null;
  fermenterState: FermenterState;
  yeastPopulation: YeastPopulation | null;
  equipment: EquipmentState;
  flavorProfile: FlavorProfile;
  history: HistoryPoint[];
  result: GameResult | null;
  actions: {
    startBrewing: (recipe: Recipe, yeast: YeastStrain) => void;
    updateEquipment: (equipment: Partial<EquipmentState>) => void;
    setTargetTemperature: (temp: number) => void;
    pauseGame: () => void;
    resumeGame: () => void;
    setTimeScale: (scale: number) => void;
    resetGame: () => void;
    tick: (deltaTime: number) => void;
  };
}
