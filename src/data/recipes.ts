import { Recipe } from '../types';

export const recipes: Recipe[] = [
  {
    id: 'pale-ale',
    name: '美式淡色艾尔',
    type: 'beer',
    initialSugar: 120,
    initialPh: 5.4,
    initialVolume: 50,
    baseColor: '#D4A574',
    targetAlcohol: 5.5,
    targetFlavor: '清爽的柑橘和热带水果香气，适中的苦味',
    recommendedYeast: ['us-05'],
    description: '经典的美式淡色艾尔，使用淡色麦芽和美式酒花，适合初学者。'
  },
  {
    id: 'ipa',
    name: '印度淡色艾尔 IPA',
    type: 'beer',
    initialSugar: 150,
    initialPh: 5.3,
    initialVolume: 50,
    baseColor: '#C19A6B',
    targetAlcohol: 6.8,
    targetFlavor: '浓郁的热带水果和松针香气，强烈的苦味',
    recommendedYeast: ['us-05'],
    description: '酒花炸弹风格的IPA，高酒精度高苦味，是精酿啤酒的代表。'
  },
  {
    id: 'british-ale',
    name: '英式淡色艾尔',
    type: 'beer',
    initialSugar: 110,
    initialPh: 5.2,
    initialVolume: 50,
    baseColor: '#8B4513',
    targetAlcohol: 4.5,
    targetFlavor: '烤麦芽和焦糖香气，带有苹果和梨的果香',
    recommendedYeast: ['s-04'],
    description: '传统英式艾尔，酒体饱满，口感圆润，适合搭配英式料理。'
  },
  {
    id: 'belgian-tripel',
    name: '比利时三料',
    type: 'beer',
    initialSugar: 180,
    initialPh: 5.5,
    initialVolume: 50,
    baseColor: '#F5DEB3',
    targetAlcohol: 9.5,
    targetFlavor: '复杂的香料和胡椒气息，带有香蕉和柑橘果香',
    recommendedYeast: ['t-58'],
    description: '比利时修道院风格，高酒精度但口感干爽，适合资深酿酒师。'
  },
  {
    id: 'wheat-beer',
    name: '德式小麦啤酒',
    type: 'beer',
    initialSugar: 130,
    initialPh: 5.4,
    initialVolume: 50,
    baseColor: '#FFE4B5',
    targetAlcohol: 5.2,
    targetFlavor: '标志性的香蕉和丁香香气，轻盈的酒体',
    recommendedYeast: ['w-3470'],
    description: '巴伐利亚经典小麦啤酒，浑浊的酒体，适合夏天饮用。'
  },
  {
    id: 'pilsner',
    name: '捷克皮尔森',
    type: 'beer',
    initialSugar: 115,
    initialPh: 5.2,
    initialVolume: 50,
    baseColor: '#FFD700',
    targetAlcohol: 4.8,
    targetFlavor: '干净清爽，淡淡的麦芽甜感和萨兹酒花香气',
    recommendedYeast: ['k-97'],
    description: '世界第一款淡色拉格，需要低温发酵，考验控温技术。'
  },
  {
    id: 'cabernet',
    name: '赤霞珠红葡萄酒',
    type: 'wine',
    initialSugar: 240,
    initialPh: 3.5,
    initialVolume: 50,
    baseColor: '#660033',
    targetAlcohol: 13.5,
    targetFlavor: '黑醋栗和黑樱桃香气，柔和的单宁，橡木陈酿潜力',
    recommendedYeast: ['d47'],
    description: '葡萄之王，需要耐心发酵，适合长期陈酿。'
  },
  {
    id: 'chardonnay',
    name: '霞多丽白葡萄酒',
    type: 'wine',
    initialSugar: 220,
    initialPh: 3.4,
    initialVolume: 50,
    baseColor: '#FFFACD',
    targetAlcohol: 12.5,
    targetFlavor: '青苹果和柑橘香气，带有黄油和香草的圆润感',
    recommendedYeast: ['71b'],
    description: '白葡萄之王，可以酿造从清爽到饱满的多种风格。'
  },
  {
    id: 'sparkling',
    name: '起泡葡萄酒',
    type: 'wine',
    initialSugar: 200,
    initialPh: 3.2,
    initialVolume: 50,
    baseColor: '#FFFFF0',
    targetAlcohol: 11.5,
    targetFlavor: '清新的柑橘和白花香气，细腻持久的气泡',
    recommendedYeast: ['ec1118'],
    description: '香槟风格起泡酒，需要二次发酵产生气泡，技术要求高。'
  }
];

export const getRecipeById = (id: string): Recipe | undefined => {
  return recipes.find(r => r.id === id);
};
