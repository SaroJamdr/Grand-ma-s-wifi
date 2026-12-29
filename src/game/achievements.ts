import type { LevelId, SaveData } from './types';

export interface AchievementDef {
  id: string;
  titleNe: string;
  titleEn: string;
  descNe: string;
  icon: 'wifi' | 'zap' | 'salad' | 'heart' | 'shield' | 'smile' | 'trophy' | 'star';
  accent: string;
}

export interface RunSummaryForAchievements {
  levelId: LevelId;
  timeUsedSec: number;
  finalFullness: number;
  finalAnger: number;
  snacksAccepted: number;
  snacksRefused: number;
  mischiefsStopped: number;
  stars: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_wifi',
    titleNe: 'पहिलो कनेक्सन',
    titleEn: 'First Online',
    descNe: 'पहिलो पटक कुनै पनि तहमा वाइ-फाइ जोड्नुहोस्।',
    icon: 'wifi',
    accent: '#10b981',
  },
  {
    id: 'speed_fixer',
    titleNe: 'स्पिड फिक्सर',
    titleEn: 'Speed Fixer',
    descNe: 'कुनै पनि तह ४५ सेकेन्डभित्रै पूरा गर्नुहोस्।',
    icon: 'zap',
    accent: '#f59e0b',
  },
  {
    id: 'diet_master',
    titleNe: 'डाइट मास्टर',
    titleEn: 'Diet Master',
    descNe: 'कुनै खाजा नखाई वा पेट २५% भन्दा कम राखेर जित्नुहोस्।',
    icon: 'salad',
    accent: '#22c55e',
  },
  {
    id: 'grandmas_favorite',
    titleNe: 'हजुरआमाको प्यारो',
    titleEn: "Grandma's Favorite",
    descNe: 'एकै खेलमा ३ वा बढी खाजा खाएर पनि जित्नुहोस्।',
    icon: 'heart',
    accent: '#e11d48',
  },
  {
    id: 'mischief_blocker',
    titleNe: 'झारु रक्षक',
    titleEn: 'Router Guardian',
    descNe: 'हजुरआमाको बदमासी जम्मा ३ पटक समयमै रोक्नुहोस्।',
    icon: 'shield',
    accent: '#3b82f6',
  },
  {
    id: 'calm_grandma',
    titleNe: 'शान्त हजुरआमा',
    titleEn: 'Peace Maker',
    descNe: 'हजुरआमाको रिस ३०% भन्दा कम राखेर तह जित्नुहोस्।',
    icon: 'smile',
    accent: '#14b8a6',
  },
  {
    id: 'three_star_hero',
    titleNe: 'तीन-तारे खेलाडी',
    titleEn: 'Three-Star Hero',
    descNe: 'कुनै पनि तहमा पूरा ३ तारा हासिल गर्नुहोस्।',
    icon: 'star',
    accent: '#eab308',
  },
  {
    id: 'all_rooms',
    titleNe: 'घरभरिको वाइ-फाइ',
    titleEn: 'Full House Champion',
    descNe: 'बैठक, भान्सा, बगैँचा र छत — चारवटै तह जित्नुहोस्।',
    icon: 'trophy',
    accent: '#f97316',
  },
];

export function evaluateNewAchievements(
  save: SaveData,
  run: RunSummaryForAchievements,
  allLevelIds: LevelId[]
): string[] {
  const already = new Set(save.achievements);
  const newlyUnlocked: string[] = [];

  const check = (id: string, condition: boolean) => {
    if (condition && !already.has(id)) {
      newlyUnlocked.push(id);
    }
  };

  const totalMischiefs = save.stats.totalMischiefsStopped + run.mischiefsStopped;
  const completedLevels = new Set(Object.keys(save.records) as LevelId[]);
  completedLevels.add(run.levelId);

  check('first_wifi', true);
  check('speed_fixer', run.timeUsedSec <= 45);
  check('diet_master', run.snacksAccepted === 0 || run.finalFullness < 25);
  check('grandmas_favorite', run.snacksAccepted >= 3);
  check('mischief_blocker', totalMischiefs >= 3);
  check('calm_grandma', run.finalAnger < 30);
  check('three_star_hero', run.stars >= 3);
  check(
    'all_rooms',
    allLevelIds.every((id) => completedLevels.has(id))
  );

  return newlyUnlocked;
}
