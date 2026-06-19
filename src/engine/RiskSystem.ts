import { FermenterState, YeastPopulation, GameResult, FlavorProfile } from '../types';

const RISK_THRESHOLDS = {
  temperatureDanger: 5,
  temperatureCritical: 8,
  phDanger: 0.5,
  phCritical: 0.8,
  pressureDanger: 1.5,
  pressureCritical: 2.0,
  contaminationWarning: 30,
  contaminationDanger: 60,
  contaminationCritical: 85,
};

export interface RiskAssessment {
  overallRisk: number;
  temperatureRisk: number;
  phRisk: number;
  pressureRisk: number;
  contaminationRisk: number;
  warnings: string[];
  isCritical: boolean;
}

export const assessTemperatureRisk = (
  fermenter: FermenterState,
  yeast: YeastPopulation
): { level: number; message: string | null } => {
  const { min, max } = yeast.strain.optimalTemp;
  const temp = fermenter.temperature;
  
  if (temp < min - RISK_THRESHOLDS.temperatureCritical) {
    return { level: 100, message: `温度过低！酵母即将进入休眠状态` };
  }
  if (temp > max + RISK_THRESHOLDS.temperatureCritical) {
    return { level: 100, message: `温度过高！酵母大量死亡，可能产生不良风味` };
  }
  
  if (temp < min - RISK_THRESHOLDS.temperatureDanger) {
    return { level: 70, message: `温度偏低，发酵速率减慢` };
  }
  if (temp > max + RISK_THRESHOLDS.temperatureDanger) {
    return { level: 70, message: `温度偏高，可能产生不良风味物质` };
  }
  
  if (temp < min || temp > max) {
    return { level: 30, message: `温度略偏离最佳范围` };
  }
  
  return { level: 0, message: null };
};

export const assessPhRisk = (
  fermenter: FermenterState,
  yeast: YeastPopulation
): { level: number; message: string | null } => {
  const { min, max } = yeast.strain.optimalPh;
  const ph = fermenter.ph;
  
  if (ph < min - RISK_THRESHOLDS.phCritical) {
    return { level: 100, message: `pH过低！酸度过高，酵母活性严重受抑` };
  }
  if (ph > max + RISK_THRESHOLDS.phCritical) {
    return { level: 100, message: `pH过高！杂菌污染风险极大` };
  }
  
  if (ph < min - RISK_THRESHOLDS.phDanger) {
    return { level: 60, message: `pH偏低，发酵效率下降` };
  }
  if (ph > max + RISK_THRESHOLDS.phDanger) {
    return { level: 60, message: `pH偏高，增加杂菌污染风险` };
  }
  
  if (ph < min || ph > max) {
    return { level: 20, message: `pH略偏离最佳范围` };
  }
  
  return { level: 0, message: null };
};

export const assessPressureRisk = (
  fermenter: FermenterState
): { level: number; message: string | null } => {
  const pressure = fermenter.pressure;
  
  if (pressure > RISK_THRESHOLDS.pressureCritical) {
    return { level: 100, message: `压力过高！立即打开排气阀，否则可能发生爆炸！` };
  }
  
  if (pressure > RISK_THRESHOLDS.pressureDanger) {
    return { level: 70, message: `压力偏高，建议打开排气阀释放部分CO2` };
  }
  
  return { level: 0, message: null };
};

export const assessContaminationRisk = (
  fermenter: FermenterState,
  elapsedTime: number
): { level: number; message: string | null } => {
  const contamination = fermenter.contaminationLevel;
  
  if (contamination > RISK_THRESHOLDS.contaminationCritical) {
    return { level: 100, message: `严重杂菌污染！整批酒已变酸发臭，发酵失败！` };
  }
  
  if (contamination > RISK_THRESHOLDS.contaminationDanger) {
    return { level: 80, message: `杂菌污染严重！酒体可能变酸，建议终止发酵` };
  }
  
  if (contamination > RISK_THRESHOLDS.contaminationWarning) {
    return { level: 40, message: `检测到少量杂菌，请注意卫生控制` };
  }
  
  return { level: 0, message: null };
};

export const calculateContaminationGrowth = (
  fermenter: FermenterState,
  yeast: YeastPopulation,
  equipment: { exhaustValve: { open: boolean } },
  deltaTime: number
): number => {
  const tempRisk = Math.abs(fermenter.temperature - (yeast.strain.optimalTemp.min + yeast.strain.optimalTemp.max) / 2) / 10;
  const phRisk = Math.abs(fermenter.ph - (yeast.strain.optimalPh.min + yeast.strain.optimalPh.max) / 2) / 2;
  const opennessRisk = equipment.exhaustValve.open ? 1.5 : 0.3;
  const yeastHealthFactor = (100 - yeast.health) / 100;
  
  const baseGrowth = 0.01 * (1 + tempRisk * 0.5 + phRisk * 0.3 + opennessRisk * 0.4 + yeastHealthFactor * 0.6);
  
  if (yeast.activity < 30) {
    return baseGrowth * deltaTime * 2;
  }
  
  return baseGrowth * deltaTime;
};

export const assessOverallRisk = (
  fermenter: FermenterState,
  yeast: YeastPopulation,
  elapsedTime: number
): RiskAssessment => {
  const tempRisk = assessTemperatureRisk(fermenter, yeast);
  const phRisk = assessPhRisk(fermenter, yeast);
  const pressureRisk = assessPressureRisk(fermenter);
  const contaminationRisk = assessContaminationRisk(fermenter, elapsedTime);
  
  const warnings: string[] = [];
  if (tempRisk.message) warnings.push(tempRisk.message);
  if (phRisk.message) warnings.push(phRisk.message);
  if (pressureRisk.message) warnings.push(pressureRisk.message);
  if (contaminationRisk.message) warnings.push(contaminationRisk.message);
  
  const overallRisk = Math.max(
    tempRisk.level,
    phRisk.level,
    pressureRisk.level,
    contaminationRisk.level
  );
  
  return {
    overallRisk,
    temperatureRisk: tempRisk.level,
    phRisk: phRisk.level,
    pressureRisk: pressureRisk.level,
    contaminationRisk: contaminationRisk.level,
    warnings,
    isCritical: overallRisk >= 90,
  };
};

export const evaluateResult = (
  fermenter: FermenterState,
  yeast: YeastPopulation,
  flavorProfile: FlavorProfile,
  elapsedTime: number,
  targetAlcohol: number
): GameResult => {
  if (fermenter.contaminationLevel > RISK_THRESHOLDS.contaminationCritical) {
    return {
      success: false,
      alcoholContent: fermenter.alcoholConcentration,
      flavorScore: 0,
      quality: 'poor',
      failureReason: '杂菌污染严重，酒体变酸发臭，发酵失败！',
      flavorProfile,
      fermentationTime: elapsedTime,
    };
  }
  
  const alcoholDeviation = Math.abs(fermenter.alcoholConcentration - targetAlcohol);
  const alcoholScore = Math.max(0, 100 - alcoholDeviation * 15);
  
  const flavorBalance = 100 - (
    Math.abs(flavorProfile.esters - 50) * 0.5 +
    Math.abs(flavorProfile.phenols - 40) * 0.4 +
    Math.abs(flavorProfile.higherAlcohols - 30) * 0.3 +
    flavorProfile.diacetyl * 0.8 +
    flavorProfile.sulfurCompounds * 1.5
  );
  
  const technicalScore = 100 - (
    Math.abs(fermenter.ph - (yeast.strain.optimalPh.min + yeast.strain.optimalPh.max) / 2) * 10 +
    fermenter.contaminationLevel * 0.8
  );
  
  const flavorScore = Math.max(0, (alcoholScore * 0.4 + flavorBalance * 0.4 + technicalScore * 0.2));
  
  let quality: GameResult['quality'] = 'poor';
  if (flavorScore >= 90) quality = 'masterpiece';
  else if (flavorScore >= 75) quality = 'excellent';
  else if (flavorScore >= 60) quality = 'good';
  else if (flavorScore >= 40) quality = 'fair';
  
  return {
    success: flavorScore >= 40,
    alcoholContent: fermenter.alcoholConcentration,
    flavorScore: Math.round(flavorScore),
    quality,
    flavorProfile,
    fermentationTime: elapsedTime,
  };
};

export const isFermentationComplete = (
  fermenter: FermenterState,
  yeast: YeastPopulation,
  elapsedTime: number
): boolean => {
  if (fermenter.sugarConcentration < 2) return true;
  
  const alcoholRatio = fermenter.alcoholConcentration / yeast.strain.alcoholTolerance;
  const sugarDepletionFactor = 1 - (fermenter.sugarConcentration / 100);
  const activityFactor = 1 - (yeast.activity / 100);
  
  const stationaryConfidence = (alcoholRatio * 0.5 + sugarDepletionFactor * 0.3 + activityFactor * 0.2);
  
  if (stationaryConfidence > 0.7 && fermenter.sugarConcentration < 5) return true;
  if (yeast.health < 10) return true;
  if (fermenter.sugarConcentration < 1 && elapsedTime > 10) return true;
  
  return false;
};
