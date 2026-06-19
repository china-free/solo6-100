import { FermenterState, YeastPopulation, FlavorProfile, EquipmentState } from '../types';
import { calculateLagFactor } from './Microbiology';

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
  deltaTime: number,
  aerobicRatio: number = 1
): {
  sugarConsumed: number;
  oxygenConsumed: number;
  co2Produced: number;
  heatProduced: number;
  biomassProduced: number;
} => {
  if (fermenter.oxygenLevel < 0.1 || fermenter.sugarConcentration < 1 || aerobicRatio <= 0) {
    return { sugarConsumed: 0, oxygenConsumed: 0, co2Produced: 0, heatProduced: 0, biomassProduced: 0 };
  }

  const activityFactor = yeast.activity / 100;
  const biomassFactor = yeast.count / 100;
  
  const baseRate = STOICHIOMETRY.sugarConsumptionRate * activityFactor * biomassFactor * aerobicRatio;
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
  deltaTime: number,
  anaerobicRatio: number = 1
): {
  sugarConsumed: number;
  alcoholProduced: number;
  co2Produced: number;
  heatProduced: number;
} => {
  if (fermenter.sugarConcentration < 1 || anaerobicRatio <= 0) {
    return { sugarConsumed: 0, alcoholProduced: 0, co2Produced: 0, heatProduced: 0 };
  }

  const activityFactor = yeast.activity / 100;
  const biomassFactor = Math.min(yeast.count / 50, 2);
  const attenuationFactor = yeast.strain.attenuation / 100;
  
  const baseRate = STOICHIOMETRY.sugarConsumptionRate * 0.8 * activityFactor * biomassFactor * attenuationFactor * anaerobicRatio;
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
  deltaTime: number,
  elapsedTime: number
): FlavorProfile => {
  const lagFactor = calculateLagFactor(elapsedTime);
  const activityFactor = (yeast.activity / 100) * lagFactor;
  const healthFactor = yeast.health / 100;
  
  const tempOptimalCenter = (yeast.strain.optimalTemp.min + yeast.strain.optimalTemp.max) / 2;
  const tempDeviation = Math.abs(fermenter.temperature - tempOptimalCenter);
  const tempOptimalRange = yeast.strain.optimalTemp.max - yeast.strain.optimalTemp.min;
  const tempFactor = 1 + Math.max(0, (tempDeviation - tempOptimalRange * 0.3) / tempOptimalRange) * 1.5;
  
  const anaerobicFactor = 1 - yeast.aerobicRatio;
  
  const baseRate = activityFactor * healthFactor * deltaTime;
  
  const esterProduction = yeast.strain.esterProduction / 100 * tempFactor * baseRate * 0.02;
  const phenolProduction = yeast.strain.phenolProduction / 100 * tempFactor * baseRate * 0.015;
  const higherAlcoholsProduction = (yeast.strain.attenuation / 100) * (0.5 + 0.5 * anaerobicFactor) * baseRate * 0.01;
  const diacetylProduction = yeast.strain.diacetylProduction / 100 * baseRate * 0.008;
  
  const tempStressFactor = Math.max(0, (fermenter.temperature - yeast.strain.optimalTemp.max - 3) / 10);
  const healthStressFactor = Math.max(0, (50 - yeast.health) / 50);
  const sulfurProduction = (tempStressFactor + healthStressFactor) * 0.005 * deltaTime;
  
  const contaminationFactor = Math.max(0, (fermenter.contaminationLevel - 30) / 70);
  const anaerobicAcidity = anaerobicFactor * 0.002 * deltaTime;
  const contaminationAcidity = contaminationFactor * 0.02 * deltaTime;
  const acidityChange = anaerobicAcidity + contaminationAcidity;

  return {
    esters: Math.min(100, currentFlavors.esters + esterProduction),
    phenols: Math.min(100, currentFlavors.phenols + phenolProduction),
    higherAlcohols: Math.min(100, currentFlavors.higherAlcohols + higherAlcoholsProduction),
    diacetyl: Math.min(100, currentFlavors.diacetyl + diacetylProduction),
    sulfurCompounds: Math.min(100, currentFlavors.sulfurCompounds + sulfurProduction),
    acidity: Math.min(100, currentFlavors.acidity + acidityChange),
  };
};

export const calculateAerobicRatio = (
  oxygen: number,
  sugar: number,
  yeastCount: number
): number => {
  if (oxygen < 0.1 || sugar < 1) {
    return 0;
  }
  
  const oxygenSaturation = Math.min(1, oxygen / 6);
  const sugarFactor = Math.min(1, sugar / 50);
  const biomassFactor = Math.min(1, 50 / Math.max(yeastCount, 1));
  
  const aerobicPreference = oxygenSaturation * sugarFactor * biomassFactor;
  const oxygenThreshold = 1.5;
  const oxygenTransitionWidth = 2;
  
  if (oxygen > oxygenThreshold + oxygenTransitionWidth) {
    return aerobicPreference;
  } else if (oxygen < oxygenThreshold - oxygenTransitionWidth) {
    return aerobicPreference * 0.1;
  } else {
    const transitionProgress = (oxygen - (oxygenThreshold - oxygenTransitionWidth)) / (oxygenTransitionWidth * 2);
    return aerobicPreference * (0.1 + transitionProgress * 0.9);
  }
};

export const calculateTemperatureChange = (
  fermenter: FermenterState,
  heatProduced: number,
  deltaTime: number,
  equipment: EquipmentState,
  ambientTemp: number = 22
): number => {
  const heatCapacity = fermenter.volume * 4.186 * 1000;
  
  const heatTransferCoefficient = 0.15;
  const surfaceArea = 6 * Math.pow(fermenter.volume / 100, 2/3);
  const naturalHeatExchange = 
    (ambientTemp - fermenter.temperature) * heatTransferCoefficient * surfaceArea * deltaTime / heatCapacity;
  
  let coolingHeat = 0;
  if (equipment.coolingJacket.active) {
    const coolingPower = 5000 * equipment.coolingJacket.power;
    const tempDiff = Math.max(0, fermenter.temperature - ambientTemp);
    const efficiency = Math.min(1, tempDiff / 15);
    coolingHeat = -coolingPower * efficiency * deltaTime / heatCapacity;
  }
  
  let heatingHeat = 0;
  if (equipment.heatingElement.active) {
    const heatingPower = 3000 * equipment.heatingElement.power;
    heatingHeat = heatingPower * deltaTime / heatCapacity;
  }
  
  const fermentationHeat = heatProduced * 1000 * deltaTime / heatCapacity;
  
  const totalTempChange = naturalHeatExchange + coolingHeat + heatingHeat + fermentationHeat;
  
  return totalTempChange;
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
