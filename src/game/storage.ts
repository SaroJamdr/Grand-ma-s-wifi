import { evaluateNewAchievements, type RunSummaryForAchievements } from './achievements';
import type { LevelId, PlayerStats, SaveData } from './types';

const STORAGE_KEY = 'hajuraama_wifi_save_v1';

const DEFAULT_STATS: PlayerStats = {
  totalVictories: 0,
  totalSnacksAccepted: 0,
  totalSnacksRefused: 0,
  totalMischiefsStopped: 0,
};

const DEFAULT_SAVE: SaveData = {
  unlocked: ['living'],
  records: {},
  muted: false,
  musicEnabled: true,
  achievements: [],
  stats: { ...DEFAULT_STATS },
};

export const LEVEL_ORDER: LevelId[] = ['living', 'kitchen', 'garden', 'roof'];

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_SAVE,
        unlocked: ['living'],
        records: {},
        achievements: [],
        stats: { ...DEFAULT_STATS },
      };
    }
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const unlocked: LevelId[] = Array.isArray(parsed.unlocked)
      ? parsed.unlocked.filter((id): id is LevelId => LEVEL_ORDER.includes(id))
      : ['living'];
    if (!unlocked.includes('living')) unlocked.unshift('living');
    const achievements = Array.isArray(parsed.achievements)
      ? parsed.achievements.filter((id): id is string => typeof id === 'string')
      : [];
    const stats: PlayerStats = {
      totalVictories: Number(parsed.stats?.totalVictories ?? 0),
      totalSnacksAccepted: Number(parsed.stats?.totalSnacksAccepted ?? 0),
      totalSnacksRefused: Number(parsed.stats?.totalSnacksRefused ?? 0),
      totalMischiefsStopped: Number(parsed.stats?.totalMischiefsStopped ?? 0),
    };
    return {
      unlocked,
      records: parsed.records ?? {},
      muted: Boolean(parsed.muted),
      musicEnabled: parsed.musicEnabled === undefined ? true : Boolean(parsed.musicEnabled),
      achievements,
      stats,
    };
  } catch {
    return {
      ...DEFAULT_SAVE,
      unlocked: ['living'],
      records: {},
      achievements: [],
      stats: { ...DEFAULT_STATS },
    };
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

export function recordLevelVictory(
  current: SaveData,
  run: RunSummaryForAchievements
): { save: SaveData; newAchievements: string[] } {
  const { levelId, stars, timeUsedSec } = run;
  const idx = LEVEL_ORDER.indexOf(levelId);
  const nextLevel = idx >= 0 && idx < LEVEL_ORDER.length - 1 ? LEVEL_ORDER[idx + 1] : null;
  const unlocked = [...current.unlocked];
  if (nextLevel && !unlocked.includes(nextLevel)) {
    unlocked.push(nextLevel);
  }
  const prev = current.records[levelId];
  const bestTimeSec =
    prev && prev.bestTimeSec < timeUsedSec ? prev.bestTimeSec : Math.round(timeUsedSec);
  const bestStars = prev && prev.stars > stars ? prev.stars : stars;

  const newAchievements = evaluateNewAchievements(current, run, LEVEL_ORDER);
  const mergedAchievements = Array.from(
    new Set([...current.achievements, ...newAchievements])
  );

  const updated: SaveData = {
    ...current,
    unlocked,
    records: {
      ...current.records,
      [levelId]: { stars: bestStars, bestTimeSec },
    },
    achievements: mergedAchievements,
    stats: {
      totalVictories: current.stats.totalVictories + 1,
      totalSnacksAccepted: current.stats.totalSnacksAccepted + run.snacksAccepted,
      totalSnacksRefused: current.stats.totalSnacksRefused + run.snacksRefused,
      totalMischiefsStopped: current.stats.totalMischiefsStopped + run.mischiefsStopped,
    },
  };
  persistSaveData(updated);
  return { save: updated, newAchievements };
}
