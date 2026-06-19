import {
  FermenterState,
  YeastPopulation,
  YeastStrain,
  Recipe,
  FlavorProfile,
  EquipmentState,
  HistoryPoint,
  GameResult,
} from '../types';

import {
  determineYeastPhase,
  calculateMetabolicRatios,
  calculateGrowthRate,
  calculateDeathRate,
  calculateYeastActivity,
  calculateYeastHealth,
} from './Microbiology';

import {
  calculateAerobicRespiration,
  calculateAnaerobicFermentation,
  calculateFlavorProduction,
  calculateTemperatureChange,
  calculatePressureChange,
  calculateOxygenExchange,
  calculatePhChange,
} from './Chemistry';

import {
  calculateContaminationGrowth,
  assessOverallRisk,
  evaluateResult,
  isFermentationComplete,
  RiskAssessment,
} from './RiskSystem';

export class FermentationEngine {
  private fermenter: FermenterState;
  private yeast: YeastPopulation | null;
  private equipment: EquipmentState;
  private flavor: FlavorProfile;
  private history: HistoryPoint[];
  private elapsedTime: number;
  private recipe: Recipe | null;
  private result: GameResult | null;

  constructor() {
    this.fermenter = this.createInitialFermenterState();
    this.yeast = null;
    this.equipment = this.createInitialEquipmentState();
    this.flavor = this.createInitialFlavorProfile();
    this.history = [];
    this.elapsedTime = 0;
    this.recipe = null;
    this.result = null;
  }

  private createInitialFermenterState(): FermenterState {
    return {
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
  }

  private createInitialEquipmentState(): EquipmentState {
    return {
      coolingJacket: { active: false, power: 0 },
      heatingElement: { active: false, power: 0 },
      exhaustValve: { open: false, flow: 0.5 },
      sugarDoser: { active: false, rate: 0 },
      oxygenator: { active: false, rate: 0 },
    };
  }

  private createInitialFlavorProfile(): FlavorProfile {
    return {
      esters: 0,
      phenols: 0,
      higherAlcohols: 0,
      diacetyl: 0,
      sulfurCompounds: 0,
      acidity: 0,
    };
  }

  public startBrewing(recipe: Recipe, yeastStrain: YeastStrain): void {
    this.recipe = recipe;
    this.elapsedTime = 0;
    this.history = [];
    this.result = null;

    this.fermenter = {
      temperature: 22,
      targetTemperature: (yeastStrain.optimalTemp.min + yeastStrain.optimalTemp.max) / 2,
      ph: recipe.initialPh,
      sugarConcentration: recipe.initialSugar,
      alcoholConcentration: 0,
      oxygenLevel: 8,
      co2Level: 0,
      pressure: 0,
      volume: recipe.initialVolume,
      color: recipe.baseColor,
      contaminationLevel: 0,
    };

    this.yeast = {
      strain: yeastStrain,
      count: 5,
      health: 95,
      activity: 10,
      phase: 'lag',
      aerobicRatio: 0,
    };

    this.flavor = this.createInitialFlavorProfile();
    this.equipment = this.createInitialEquipmentState();
  }

  public tick(deltaTime: number): {
    fermenter: FermenterState;
    yeast: YeastPopulation | null;
    equipment: EquipmentState;
    flavor: FlavorProfile;
    history: HistoryPoint[];
    riskAssessment: RiskAssessment | null;
    completed: boolean;
    result: GameResult | null;
  } {
    if (!this.yeast || !this.recipe) {
      return {
        fermenter: this.fermenter,
        yeast: null,
        equipment: this.equipment,
        flavor: this.flavor,
        history: this.history,
        riskAssessment: null,
        completed: false,
        result: null,
      };
    }

    this.elapsedTime += deltaTime;

    const metabolicRatios = calculateMetabolicRatios(
      this.yeast,
      this.fermenter.oxygenLevel,
      this.fermenter.sugarConcentration,
      this.fermenter.alcoholConcentration
    );
    this.yeast.aerobicRatio = metabolicRatios.aerobicRatio;

    this.yeast.activity = calculateYeastActivity(this.yeast, this.fermenter);
    this.yeast.health = calculateYeastHealth(this.yeast, this.fermenter, deltaTime, this.elapsedTime);

    const aerobicResult = calculateAerobicRespiration(
      this.yeast, 
      this.fermenter, 
      deltaTime,
      metabolicRatios.aerobicRatio
    );
    const anaerobicResult = calculateAnaerobicFermentation(
      this.yeast, 
      this.fermenter, 
      deltaTime,
      metabolicRatios.anaerobicRatio
    );

    const growthRate = calculateGrowthRate(this.yeast, this.fermenter, this.elapsedTime);
    const deathRate = calculateDeathRate(this.yeast, this.fermenter);
    const netGrowth = (growthRate - deathRate) * deltaTime;
    this.yeast.count = Math.max(0, this.yeast.count * (1 + netGrowth));

    const totalHeatProduced = aerobicResult.heatProduced + anaerobicResult.heatProduced;

    if (this.equipment.sugarDoser.active) {
      this.fermenter.sugarConcentration += this.equipment.sugarDoser.rate * deltaTime * 5;
    }

    this.fermenter.sugarConcentration = Math.max(
      0,
      this.fermenter.sugarConcentration - aerobicResult.sugarConsumed - anaerobicResult.sugarConsumed
    );

    this.fermenter.alcoholConcentration += anaerobicResult.alcoholProduced;

    const oxygenChange = calculateOxygenExchange(
      this.fermenter,
      aerobicResult.oxygenConsumed,
      deltaTime,
      this.equipment.oxygenator.active,
      this.equipment.oxygenator.rate
    );
    this.fermenter.oxygenLevel = Math.max(0, this.fermenter.oxygenLevel + oxygenChange);

    const totalCo2 = aerobicResult.co2Produced + anaerobicResult.co2Produced;
    this.fermenter.co2Level += totalCo2 * 0.01;

    const pressureChange = calculatePressureChange(
      this.fermenter,
      totalCo2,
      deltaTime,
      this.equipment.exhaustValve.open,
      this.equipment.exhaustValve.flow
    );
    this.fermenter.pressure = Math.max(0, this.fermenter.pressure + pressureChange);

    const tempChange = calculateTemperatureChange(
      this.fermenter, 
      totalHeatProduced, 
      deltaTime,
      this.equipment
    );
    this.fermenter.temperature = Math.max(0, Math.min(40, this.fermenter.temperature + tempChange));

    const phChange = calculatePhChange(this.fermenter, this.flavor, deltaTime);
    this.fermenter.ph = Math.max(2.5, Math.min(7, this.fermenter.ph + phChange));

    this.flavor = calculateFlavorProduction(this.yeast, this.fermenter, this.flavor, deltaTime, this.elapsedTime);

    const contaminationGrowth = calculateContaminationGrowth(
      this.fermenter,
      this.yeast,
      this.equipment,
      deltaTime
    );
    this.fermenter.contaminationLevel = Math.min(
      100,
      this.fermenter.contaminationLevel + contaminationGrowth
    );

    this.updateColor();

    this.yeast.phase = determineYeastPhase(
      this.yeast,
      this.fermenter.oxygenLevel,
      this.fermenter.sugarConcentration,
      this.fermenter.alcoholConcentration,
      this.elapsedTime
    );

    const riskAssessment = assessOverallRisk(this.fermenter, this.yeast, this.elapsedTime);

    if (this.history.length === 0 || this.elapsedTime - this.history[this.history.length - 1].time >= 0.5) {
      this.history.push({
        time: this.elapsedTime,
        temperature: this.fermenter.temperature,
        ph: this.fermenter.ph,
        sugar: this.fermenter.sugarConcentration,
        alcohol: this.fermenter.alcoholConcentration,
        oxygen: this.fermenter.oxygenLevel,
        yeastCount: this.yeast.count,
      });

      if (this.history.length > 300) {
        this.history = this.history.slice(-300);
      }
    }

    const completed = isFermentationComplete(this.fermenter, this.yeast, this.elapsedTime) || riskAssessment.overallRisk >= 95;

    if (completed && !this.result) {
      this.result = evaluateResult(
        this.fermenter,
        this.yeast,
        this.flavor,
        this.elapsedTime,
        this.recipe.targetAlcohol
      );
    }

    return {
      fermenter: { ...this.fermenter },
      yeast: { ...this.yeast },
      equipment: { ...this.equipment },
      flavor: { ...this.flavor },
      history: [...this.history],
      riskAssessment,
      completed,
      result: this.result,
    };
  }

  private updateColor(): void {
    if (!this.recipe) return;

    const baseColor = this.recipe.baseColor;
    const contaminationFactor = this.fermenter.contaminationLevel / 100;

    if (contaminationFactor > 0.5) {
      const green = Math.floor(80 + contaminationFactor * 40);
      const blue = Math.floor(40 + contaminationFactor * 20);
      this.fermenter.color = `rgb(${120 - Math.floor(contaminationFactor * 40)}, ${green}, ${blue})`;
    }
  }

  public setEquipment(equipment: Partial<EquipmentState>): void {
    this.equipment = { ...this.equipment, ...equipment };
  }

  public setTargetTemperature(temp: number): void {
    this.fermenter.targetTemperature = temp;
  }

  public getElapsedTime(): number {
    return this.elapsedTime;
  }

  public reset(): void {
    this.fermenter = this.createInitialFermenterState();
    this.yeast = null;
    this.equipment = this.createInitialEquipmentState();
    this.flavor = this.createInitialFlavorProfile();
    this.history = [];
    this.elapsedTime = 0;
    this.recipe = null;
    this.result = null;
  }
}
