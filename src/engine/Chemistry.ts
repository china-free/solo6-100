import { FermenterState, YeastPopulation, FlavorProfile } from '../types';

const STOICHIOMETRY = {
  sugarPerAlcohol: 1.8,
  co2PerAlcohol: 0.95,
  sugarConsumptionRate: 0.05,
  heatProductionRate: 0.1,
  oxygenConsumptionRate: 0.03,
};

export const calculateAerobicRespiration = (
  yeast: YeastPopulation,
  fermenter: FermenterState,
  deltaTime: number
): {
  sugarConsumed: number;
  oxygenConsumed: number;
  co2Produced: number;
  heatProduced: number;
  biomassProduced: number;
} => {
  if (yeast.phase !== 'aerobic' || fermenter.oxygenLevel < 0.1 || fermenter.sugarConcentration < 1) {
    return { sugarConsumed: 0, oxygenConsumed: 0, co2Produced: 0, heatProduced: 0, biomassProduced: 0 };
  }

  const activityFactor = yeast.activity / 100;
  const biomassFactor = yeast.count / 100;
  
  const baseRate = STOICHIOMETRY.sugarConsumptionRate * activityFactor * biomassFactor;
  const sugarConsumed = baseRate * deltaTime;
  
  const oxygenConsumed = sugarConsumed * STOICHIOMETRY.oxygenConsumptionRate * 10;
  const co2Produced = sugarConsumed * 1.5;
  const heatProduced = sugarConsumed * STOICHIOMETRY.heatProductionRate * 2;
  const biomassProduced = sugarConsumed * 0.5;

  return {
    sugarConsumed,
    oxygenConsumed,
    co2Produced,
    heatProduced,
    biomassProduced,
  };
};

export const calculateAnaerobicFermentation = (
  yeast: YeastPopulation,
  fermenter: FermenterState,
  deltaTime: number
): {
  sugarConsumed: number;
  alcoholProduced: number;
  co2Produced: number;
  heatProduced: number;
} => {
  if ((yeast.phase !== 'anaerobic' && yeast.phase !== 'stationary') || fermenter.sugarConcentration < 1) {
    return { sugarConsumed: 0, alcoholProduced: 0, co2Produced: 0, heatProduced: 0 };
  }

  const activityFactor = yeast.activity / 100;
  const biomassFactor = Math.min(yeast.count / 50, 2);
  const attenuationFactor = yeast.strain.attenuation / 100;
  
  const baseRate = STOICHIOMETRY.sugarConsumptionRate * 0.8 * activityFactor * biomassFactor * attenuationFactor;
  const sugarConsumed = baseRate * deltaTime;
  
  const alcoholProduced = sugarConsumed / STOICHIOMETRY.sugarPerAlcohol;
  const co2Produced = sugarConsumed * STOICHIOMETRY.co2PerAlcohol;
  const heatProduced = sugarConsumed * STOICHIOMETRY.heatProductionRate * 0.5;

  return {
    sugarConsumed,
    alcoholProduced,
    co2Produced,
    heatProduced,
  };
};

export const calculateFlavorProduction = (
  yeast: YeastPopulation,
  fermenter: FermenterState,
  currentFlavors: FlavorProfile,
  deltaTime: number
): FlavorProfile => {
  if (yeast.phase === 'lag' || yeast.phase === 'death') {
    return { ...currentFlavors };
  }

  const activityFactor = yeast.activity / 100;
  const tempFactor = fermenter.temperature > yeast.strain.optimalTemp.max ? 1.5 : 1;
  
  const esterProduction = yeast.strain.esterProduction / 100 * activityFactor * tempFactor * deltaTime * 0.02;
  const phenolProduction = yeast.strain.phenolProduction / 100 * activityFactor * tempFactor * deltaTime * 0.015;
  const higherAlcoholsProduction = (yeast.strain.attenuation / 100) * activityFactor * deltaTime * 0.01;
  const diacetylProduction = yeast.strain.diacetylProduction / 100 * activityFactor * deltaTime * 0.008;
  
  let sulfurProduction = 0;
  if (fermenter.temperature > yeast.strain.optimalTemp.max + 3 || yeast.health < 50) {
    sulfurProduction = 0.005 * deltaTime;
  }
  
  let acidityChange = 0;
  if (fermenter.contaminationLevel > 50) {
    acidityChange = 0.02 * deltaTime;
  } else if (yeast.phase === 'anaerobic') {
    acidityChange = 0.002 * deltaTime;
  }

  return {
    esters: Math.min(100, currentFlavors.esters + esterProduction),
    phenols: Math.min(100, currentFlavors.phenols + phenolProduction),
    higherAlcohols: Math.min(100, currentFlavors.higherAlcohols + higherAlcoholsProduction),
    diacetyl: Math.min(100, currentFlavors.diacetyl + diacetylProduction),
    sulfurCompounds: Math.min(100, currentFlavors.sulfurCompounds + sulfurProduction),
    acidity: Math.min(100, currentFlavors.acidity + acidityChange),
  };
};

export const calculateTemperatureChange = (
  fermenter: FermenterState,
  heatProduced: number,
  deltaTime: number,
  ambientTemp: number = 22
): number => {
  const heatCapacity = fermenter.volume * 4.186;
  
  const heatExchange = (ambientTemp - fermenter.temperature) * 0.005 * deltaTime;
  
  let equipmentTempChange = 0;
  if (fermenter.targetTemperature !== undefined) {
    const tempDiff = fermenter.targetTemperature - fermenter.temperature;
    equipmentTempChange = tempDiff * 0.02 * deltaTime;
  }
  
  const fermentationHeat = heatProduced * deltaTime / heatCapacity * 10;
  
  return heatExchange + equipmentTempChange + fermentationHeat;
};

export const calculatePressureChange = (
  fermenter: FermenterState,
  co2Produced: number,
  deltaTime: number,
  exhaustOpen: boolean,
  exhaustFlow: number
): number => {
  const pressureIncrease = co2Produced * 0.01 * deltaTime;
  const pressureRelease = exhaustOpen ? fermenter.pressure * 0.1 * exhaustFlow * deltaTime : 0;
  
  return Math.max(0, pressureIncrease - pressureRelease);
};

export const calculateOxygenExchange = (
  fermenter: FermenterState,
  oxygenConsumed: number,
  deltaTime: number,
  oxygenatorActive: boolean,
  oxygenatorRate: number
): number => {
  const oxygenAdded = oxygenatorActive ? oxygenatorRate * 2 * deltaTime : 0;
  const naturalDissipation = fermenter.oxygenLevel * 0.005 * deltaTime;
  
  return oxygenAdded - oxygenConsumed * deltaTime - naturalDissipation;
};

export const calculatePhChange = (
  fermenter: FermenterState,
  flavorProfile: FlavorProfile,
  deltaTime: number
): number => {
  const basePhDrop = 0.001 * deltaTime;
  const acidityFactor = flavorProfile.acidity / 100;
  const contaminationFactor = fermenter.contaminationLevel / 100 * 0.005 * deltaTime;
  
  return -(basePhDrop + contaminationFactor) * (1 + acidityFactor * 0.5);
};
