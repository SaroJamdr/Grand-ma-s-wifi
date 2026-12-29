import React, { useState } from 'react';
import {
  Heart,
  Lock,
  Salad,
  Shield,
  Smile,
  Star,
  Trophy,
  Wifi,
  Zap,
} from 'lucide-react';
import { ACHIEVEMENTS, type AchievementDef } from '../game/achievements';
import type { SaveData } from '../game/types';

interface TrophyRoomProps {
  save: SaveData;
}

const BADGE_ICONS: Record<
  AchievementDef['icon'],
  React.ComponentType<{ className?: string }>
> = {
  wifi: Wifi,
  zap: Zap,
  salad: Salad,
  heart: Heart,
  shield: Shield,
  smile: Smile,
  trophy: Trophy,
  star: Star,
};

type FilterKey = 'all' | 'unlocked' | 'locked';

export function TrophyRoom({ save }: TrophyRoomProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const unlockedSet = new Set(save.achievements);
  const unlockedCount = ACHIEVEMENTS.filter((a) => unlockedSet.has(a.id)).length;

  const visible = ACHIEVEMENTS.filter((a) => {
    if (filter === 'unlocked') return unlockedSet.has(a.id);
    if (filter === 'locked') return !unlockedSet.has(a.id);
    return true;
  });

  return (
    <section id="trophies" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#4a3122] pb-3">
        <div>
          <h2 className="font-display text-3xl text-[#fff4dc]">ट्रफी कोठा र पदकहरू</h2>
          <p className="text-sm text-[#cbb08c]">
            चुनौती पूरा गरेर पदक जम्मा गर्नुहोस् — <span className="font-mono-num text-amber-300">{unlockedCount}/{ACHIEVEMENTS.length}</span> पदक खुल्यो
          </p>
        </div>

        {/* Interactive filter tabs */}
        <div className="flex items-center gap-1 rounded-xl bg-[#2a1b12] p-1">
          {(
            [
              { id: 'all', label: 'सबै' },
              { id: 'unlocked', label: 'खुलेका' },
              { id: 'locked', label: 'बाँकी' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-[#b42336] text-white'
                  : 'text-[#d6be9e] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Career summary strip (unboxed typography, zero pills) */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-[#d6be9e]">
        <span>
          कुल जित: <strong className="font-mono-num text-[#fff4dc]">{save.stats.totalVictories}</strong>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          खाएको खाजा: <strong className="font-mono-num text-[#fff4dc]">{save.stats.totalSnacksAccepted}</strong>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          नखाएको खाजा: <strong className="font-mono-num text-[#fff4dc]">{save.stats.totalSnacksRefused}</strong>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          रोकिएको बदमासी: <strong className="font-mono-num text-[#fff4dc]">{save.stats.totalMischiefsStopped}</strong>
        </span>
      </div>

      {/* Wooden Trophy Shelf Grid */}
      {visible.length === 0 ? (
        <div className="rounded-2xl bg-[#281911] p-8 text-center text-sm text-[#cbb08c]">
          {filter === 'unlocked'
            ? 'अहिलेसम्म कुनै पदक खुलेको छैन। पहिले एउटा तह जितेर हेर्नुहोस्!'
            : 'बधाई छ! तपाईंले सबै पदक खोलिसक्नुभयो!'}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((badge) => {
            const unlocked = unlockedSet.has(badge.id);
            const Icon = BADGE_ICONS[badge.icon];
            return (
              <div
                key={badge.id}
                className={`flex flex-col gap-3 rounded-2xl p-4 transition-all ${
                  unlocked
                    ? 'bg-gradient-to-b from-[#3d281a] to-[#2c1b12] ring-1 ring-amber-400/60 shadow-lg'
                    : 'bg-[#24160f] opacity-65 ring-1 ring-[#412b1d]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                      unlocked
                        ? 'text-white shadow-md ring-2 ring-amber-200/40'
                        : 'bg-[#352218] text-[#8d7256]'
                    }`}
                    style={unlocked ? { backgroundColor: badge.accent } : undefined}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  {unlocked ? (
                    <span className="text-[11px] font-bold text-amber-300">
                      प्राप्त ✓
                    </span>
                  ) : (
                    <Lock className="h-4 w-4 text-[#7c6148]" />
                  )}
                </div>

                <div>
                  <h3 className="font-display text-xl leading-snug text-[#fff4dc]">
                    {badge.titleNe}
                  </h3>
                  <div className="text-[11px] font-medium text-[#b99c7a]">
                    {badge.titleEn}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#d9c1a3]">
                    {badge.descNe}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
