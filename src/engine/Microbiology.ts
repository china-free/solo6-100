import { YeastPopulation, FermenterState, YeastPhase } from '../types';

const GROWTH_COEFFICIENTS = {
  lagPhaseDuration: 2,
  maxGrowthRate: 0.8,
  saturationConstant: 5,
  deathRate: 0.05,
  maintenanceEnergy: 0.001,
};

export const calculateTemperatureFactor = (
  temp: number,
  optimalTemp: { min: number; max: number }
): number => {
  const optimalCenter = (optimalTemp.min + optimalTemp.max) / 2;
  const optimalRange = optimalTemp.max - optimalTemp.min;
  const distance = Math.abs(temp - optimalCenter);
  const normalizedDistance = distance / (optimalRange * 0.8);
  
  if (normalizedDistance > 1.5) {
    return 0;
  }
  
  return Math.exp(-Math.pow(normalizedDistance, 2) * 2);
};

export const calculatePhFactor = (
  ph: number,
  optimalPh: { min: number; max: number }
): number => {
  const optimalCenter = (optimalPh.min + optimalPh.max) / 2;
  const optimalRange = optimalPh.max - optimalPh.min;
  const distance = Math.abs(ph - optimalCenter);
  const normalizedDistance = distance / (optimalRange * 0.7);
  
  if (normalizedDistance > 2) {
    return 0;
  }
  
  return Math.exp(-Math.pow(normalizedDistance, 2) * 1.5);
};

export const calculateAlcoholToxicityFactor = (
  alcohol: number,
  tolerance: number
): number => {
  if (alcohol < tolerance * 0.6) {
    return 1;
  }
  
  const excess = (alcohol - tolerance * 0.6) / (tolerance * 0.4);
  return Math.max(0, 1 - Math.pow(excess, 2));
};

export const calculateSugarLimitationFactor = (sugar: number): number => {
  return sugar / (GROWTH_COEFFICIENTS.saturationConstant + sugar);
};

export const calculateOxygenFactor = (oxygen: number): number => {
  if (oxygen > 2) {
    return 1;
  }
  return oxygen / 2;
};

export const calculateLagFactor = (
  elapsedTime: number,
  lagDuration: number = GROWTH_COEFFICIENTS.lagPhaseDuration
): number => {
  if (elapsedTime <= 0) return 0;
  if (elapsedTime >= lagDuration) return 1;
  
  const progress = elapsedTime / lagDuration;
  const smoothStep = progress * progress * (3 - 2 * progress);
  return smoothStep;
};

export const calculateMetabolicRatios = (
  yeast: YeastPopulation,
  oxygen: number,
  sugar: number,
  alcohol: number
): { aerobicRatio: number; anaerobicRatio: number } => {
  if (sugar < 1) {
    return { aerobicRatio: 0, anaerobicRatio: 0 };
  }
  
  const alcoholToxicityFactor = calculateAlcoholToxicityFactor(alcohol, yeast.strain.alcoholTolerance);
  
  const oxygenHalfSaturation = 0.8;
  const aerobicOxygenFactor = oxygen / (oxygenHalfSaturation + oxygen);
  
  const criticalBiomass = 80;
  const biomassDensityFactor = Math.max(0, 1 - (yeast.count / (criticalBiomass * 2)));
  
  const sugarEnergyFactor = Math.min(1, sugar / 30);
  
  const aerobicCapacity = aerobicOxygenFactor * biomassDensityFactor * sugarEnergyFactor * alcoholToxicityFactor;
  
  const minAnaerobic = 0.1;
  const anaerobicCapacity = Math.max(minAnaerobic, 1 - aerobicCapacity * 0.8);
  
  const totalCapacity = aerobicCapacity + anaerobicCapacity;
  
  return {
    aerobicRatio: aerobicCapacity / totalCapacity,
    anaerobicRatio: anaerobicCapacity / totalCapacity,
  };
};

export const determineYeastPhase = (
  yeast: YeastPopulation,
  oxygen: number,
  sugar: number,
  alcohol: number,
  elapsedTime: number
): YeastPhase => {
  const lagFactor = calculateLagFactor(elapsedTime);
  
  if (lagFactor < 0.1) {
    return 'lag';
  }
  
  if (sugar < 2 || alcohol >= yeast.strain.alcoholTolerance * 0.95) {
    return 'stationary';
  }
  
  if (yeast.health < 15) {
    return 'death';
  }
  
  const { aerobicRatio } = calculateMetabolicRatios(yeast, oxygen, sugar, alcohol);
  
  const aerobicConfidence = aerobicRatio * (oxygen > 1.0 ? 1 : oxygen / 1.0);
  const anaerobicConfidence = (1 - aerobicRatio) * (oxygen < 0.5 ? 1 : 1 - (oxygen - 0.5) / 0.5);
  
  if (aerobicConfidence > 0.6) {
    return 'aerobic';
  }
  
  if (anaerobicConfidence > 0.6) {
    return 'anaerobic';
  }
  
  return yeast.count < 60 ? 'aerobic' : 'anaerobic';
};

export const calculateGrowthRate = (
  yeast: YeastPopulation,
  fermenter: FermenterState,
  elapsedTime: number
): number => {
  const tempFactor = calculateTemperatureFactor(
    fermenter.temperature,
    yeast.strain.optimalTemp
  );
  
  const phFactor = calculatePhFactor(
    fermenter.ph,
    yeast.strain.optimalPh
  );
  
  const alcoholFactor = calculateAlcoholToxicityFactor(
    fermenter.alcoholConcentration,
    yeast.strain.alcoholTolerance
  );
  
  const sugarFactor = calculateSugarLimitationFactor(fermenter.sugarConcentration);
  
  const oxygenFactor = calculateOxygenFactor(fermenter.oxygenLevel);
  
  const lagFactor = calculateLagFactor(elapsedTime);
  
  const healthFactor = yeast.health / 100;
  
  const maxRate = GROWTH_COEFFICIENTS.maxGrowthRate * 
                  (yeast.strain.attenuation / 100);
  
  const aerobicGrowth = maxRate * tempFactor * phFactor * alcoholFactor * sugarFactor * oxygenFactor;
  const anaerobicGrowth = maxRate * 0.3 * tempFactor * phFactor * alcoholFactor * sugarFactor;
  
  const weightedGrowth = yeast.aerobicRatio * aerobicGrowth + 
                         (1 - yeast.aerobicRatio) * anaerobicGrowth;
  
  return weightedGrowth * lagFactor * healthFactor;
};

export const calculateDeathRate = (
  yeast: YeastPopulation,
  fermenter: FermenterState
): number => {
  const tempFactor = calculateTemperatureFactor(
    fermenter.temperature,
    yeast.strain.optimalTemp
  );
  
  const phFactor = calculatePhFactor(
    fermenter.ph,
    yeast.strain.optimalPh
  );
  
  const alcoholFactor = calculateAlcoholToxicityFactor(
    fermenter.alcoholConcentration,
    yeast.strain.alcoholTolerance
  );
  
  const stressFactor = 1 - (tempFactor * phFactor * alcoholFactor);
  
  return GROWTH_COEFFICIENTS.deathRate * stressFactor;
};

export const calculateYeastActivity = (
  yeast: YeastPopulation,
  fermenter: FermenterState
): number => {
  const tempFactor = calculateTemperatureFactor(
    fermenter.temperature,
    yeast.strain.optimalTemp
  );
  
  const phFactor = calculatePhFactor(
    fermenter.ph,
    yeast.strain.optimalPh
  );
  
  const alcoholFactor = calculateAlcoholToxicityFactor(
    fermenter.alcoholConcentration,
    yeast.strain.alcoholTolerance
  );
  
  const sugarFactor = calculateSugarLimitationFactor(fermenter.sugarConcentration);
  
  return Math.min(100, tempFactor * phFactor * alcoholFactor * sugarFactor * 100);
};

export const calculateYeastHealth = (
  yeast: YeastPopulation,
  fermenter: FermenterState,
  deltaTime: number,
  elapsedTime: number
): number => {
  const tempFactor = calculateTemperatureFactor(
    fermenter.temperature,
    yeast.strain.optimalTemp
  );
  
  const phFactor = calculatePhFactor(
    fermenter.ph,
    yeast.strain.optimalPh
  );
  
  const alcoholFactor = calculateAlcoholToxicityFactor(
    fermenter.alcoholConcentration,
    yeast.strain.alcoholTolerance
  );
  
  const lagFactor = calculateLagFactor(elapsedTime);
  
  const stressFactor = 1 - (tempFactor * phFactor * alcoholFactor) * 0.5;
  
  const oxygenBenefitFactor = Math.min(1, fermenter.oxygenLevel / 4);
  const aerobicBenefit = yeast.aerobicRatio * oxygenBenefitFactor * deltaTime * 0.05;
  
  const healthDecay = -stressFactor * deltaTime * 0.1 * lagFactor;
  
  const healthChange = healthDecay + aerobicBenefit;
  
  return Math.max(0, Math.min(100, yeast.health + healthChange));
};
