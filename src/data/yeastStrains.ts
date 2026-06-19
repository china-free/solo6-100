import { YeastStrain } from '../types';

export const yeastStrains: YeastStrain[] = [
  {
    id: 'us-05',
    name: '美国艾尔酵母 US-05',
    type: 'ale',
    optimalTemp: { min: 18, max: 28 },
    optimalPh: { min: 5.2, max: 5.8 },
    alcoholTolerance: 11,
    flocculation: 75,
    attenuation: 82,
    esterProduction: 35,
    phenolProduction: 10,
    diacetylProduction: 40,
    description: '干净中性的艾尔酵母，发酵干净，适合淡色艾尔、IPA等风格。'
  },
  {
    id: 's-04',
    name: '英式艾尔酵母 S-04',
    type: 'ale',
    optimalTemp: { min: 18, max: 24 },
    optimalPh: { min: 5.0, max: 5.6 },
    alcoholTolerance: 10,
    flocculation: 85,
    attenuation: 78,
    esterProduction: 60,
    phenolProduction: 20,
    diacetylProduction: 55,
    description: '经典英式酵母，产生丰富的酯类香气，带有苹果、梨的果香。'
  },
  {
    id: 't-58',
    name: '比利时艾尔酵母 T-58',
    type: 'ale',
    optimalTemp: { min: 20, max: 28 },
    optimalPh: { min: 5.2, max: 6.0 },
    alcoholTolerance: 12,
    flocculation: 65,
    attenuation: 85,
    esterProduction: 75,
    phenolProduction: 65,
    diacetylProduction: 30,
    description: '比利时风格酵母，产生复杂的酯类和酚类，带有胡椒和香料气息。'
  },
  {
    id: 'k-97',
    name: '德国拉格酵母 K-97',
    type: 'lager',
    optimalTemp: { min: 10, max: 15 },
    optimalPh: { min: 5.0, max: 5.5 },
    alcoholTolerance: 10,
    flocculation: 80,
    attenuation: 80,
    esterProduction: 20,
    phenolProduction: 5,
    diacetylProduction: 35,
    description: '干净清爽的拉格酵母，发酵彻底，适合皮尔森、博克等风格。'
  },
  {
    id: 'w-3470',
    name: '巴伐利亚小麦酵母 W-3470',
    type: 'ale',
    optimalTemp: { min: 15, max: 22 },
    optimalPh: { min: 5.2, max: 5.8 },
    alcoholTolerance: 9,
    flocculation: 55,
    attenuation: 76,
    esterProduction: 55,
    phenolProduction: 70,
    diacetylProduction: 25,
    description: '经典德式小麦酵母，产生标志性的香蕉和丁香风味。'
  },
  {
    id: 'd47',
    name: '红葡萄酒酵母 D47',
    type: 'wine',
    optimalTemp: { min: 15, max: 25 },
    optimalPh: { min: 3.3, max: 4.0 },
    alcoholTolerance: 14,
    flocculation: 70,
    attenuation: 90,
    esterProduction: 50,
    phenolProduction: 30,
    diacetylProduction: 20,
    description: '红葡萄酒酵母，增强水果香气，适合赤霞珠、黑皮诺等品种。'
  },
  {
    id: 'ec1118',
    name: '香槟酵母 EC-1118',
    type: 'wine',
    optimalTemp: { min: 10, max: 30 },
    optimalPh: { min: 3.0, max: 4.5 },
    alcoholTolerance: 18,
    flocculation: 85,
    attenuation: 95,
    esterProduction: 25,
    phenolProduction: 15,
    diacetylProduction: 15,
    description: '高酒精度耐受酵母，发酵彻底，适合起泡酒和高酒精度葡萄酒。'
  },
  {
    id: '71b',
    name: '白葡萄酒酵母 71B',
    type: 'wine',
    optimalTemp: { min: 15, max: 22 },
    optimalPh: { min: 3.3, max: 3.8 },
    alcoholTolerance: 14,
    flocculation: 65,
    attenuation: 88,
    esterProduction: 70,
    phenolProduction: 20,
    diacetylProduction: 30,
    description: '白葡萄酒酵母，产生浓郁的花香和果香，适合霞多丽、雷司令。'
  }
];

export const getYeastById = (id: string): YeastStrain | undefined => {
  return yeastStrains.find(y => y.id === id);
};
