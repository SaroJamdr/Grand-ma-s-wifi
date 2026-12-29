import React from 'react';
import {
  ArrowRight,
  Clock,
  Home,
  Moon,
  PhoneCall,
  Play,
  RotateCcw,
  Star,
  Trophy,
  Wifi,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../game/achievements';
import type { GameOverReason, LevelConfig } from '../game/types';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
}

export function PauseModal({ onResume, onRestart, onHome }: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="animate-pop-in w-full max-w-sm rounded-3xl bg-[#2a1b12] p-6 text-center text-[#fdf3e4] shadow-2xl ring-2 ring-[#b98249]/50">
        <h2 className="font-display text-3xl text-[#fff4dc]">खेल रोकियो</h2>
        <p className="mt-1 text-sm text-[#cbb08c]">एकछिन सास फेरेर फेरि वाइ-फाइ बचाऔँ!</p>
        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#14532d]"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>फेरि निरन्तर</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#41291b] px-4 py-2.5 text-sm font-bold text-[#fff4dc] hover:bg-[#533524]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>फेरि सुरु</span>
          </button>
          <button
            type="button"
            onClick={onHome}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#2e1e14] px-4 py-2.5 text-sm font-semibold text-[#d6be9e] hover:bg-[#3d281b]"
          >
            <Home className="h-4 w-4" />
            <span>मुख्य मेनु</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface VictoryModalProps {
  level: LevelConfig;
  nextLevel: LevelConfig | null;
  stars: number;
  timeUsedSec: number;
  snacksAccepted: number;
  snacksRefused: number;
  mischiefsStopped: number;
  newAchievementIds: string[];
  onNext: () => void;
  onReplay: () => void;
  onHome: () => void;
}

export function VictoryModal({
  level,
  nextLevel,
  stars,
  timeUsedSec,
  snacksAccepted,
  snacksRefused,
  mischiefsStopped,
  newAchievementIds,
  onNext,
  onReplay,
  onHome,
}: VictoryModalProps) {
  const newBadges = ACHIEVEMENTS.filter((a) => newAchievementIds.includes(a.id));
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="animate-pop-in w-full max-w-md rounded-3xl bg-[#fff7e6] p-6 text-center text-[#2d1a10] shadow-2xl ring-4 ring-emerald-500">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md">
          <Wifi className="h-9 w-9" />
        </div>
        <div className="text-xs font-bold text-emerald-700">{level.nameNe} पूरा भयो!</div>
        <h2 className="font-display mt-1 text-3xl text-[#2d1a10]">
          बधाई! वाइ-फाइ चल्न थाल्यो!
        </h2>
        <p className="mt-1 text-sm text-[#6b4832]">
          सबै बत्ती हरियो भए! अनलाइन म्याच अब आरामले खेल!
        </p>

        <div className="my-4 flex items-center justify-center gap-2">
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              className={`h-9 w-9 transition-transform ${
                s <= stars ? 'fill-amber-400 text-amber-500 scale-110' : 'text-[#dcc6a4]'
              }`}
            />
          ))}
        </div>

        <div className="mb-5 grid grid-cols-3 gap-2 border-y border-[#e3cba5] py-3 text-center">
          <div>
            <div className="font-mono-num text-xl font-bold text-[#2d1a10]">{Math.round(timeUsedSec)}s</div>
            <div className="text-[11px] text-[#7a543b]">समय लाग्यो</div>
          </div>
          <div>
            <div className="font-mono-num text-xl font-bold text-[#2d1a10]">
              {snacksAccepted}/{snacksRefused}
            </div>
            <div className="text-[11px] text-[#7a543b]">खाएको / नखाएको</div>
          </div>
          <div>
            <div className="font-mono-num text-xl font-bold text-[#2d1a10]">{mischiefsStopped}</div>
            <div className="text-[11px] text-[#7a543b]">बदमासी रोकियो</div>
          </div>
        </div>

        {newBadges.length > 0 && (
          <div className="mb-4 rounded-2xl bg-[#f5e3ba] p-3 text-left ring-1 ring-amber-500/40">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#8a4f0a]">
              <Trophy className="h-4 w-4 text-amber-600" />
              <span>नयाँ पदक खुल्यो!</span>
            </div>
            <div className="space-y-1">
              {newBadges.map((b) => (
                <div key={b.id} className="text-xs font-semibold text-[#2d1a10]">
                  {b.titleNe} <span className="font-normal text-[#6b4832]">({b.titleEn})</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onReplay}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#ebd5b3] px-4 py-2.5 text-sm font-bold text-[#3b2416] hover:bg-[#dfc396]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>फेरि खेलौँ</span>
          </button>
          {nextLevel ? (
            <button
              type="button"
              onClick={onNext}
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#14532d]"
            >
              <span>{nextLevel.nameNe}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onHome}
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#b42336] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#991b2c]"
            >
              <Home className="h-4 w-4" />
              <span>मुख्य मेनु</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface GameOverModalProps {
  reason: GameOverReason;
  level: LevelConfig;
  snacksAccepted: number;
  snacksRefused: number;
  onRetry: () => void;
  onHome: () => void;
}

export function GameOverModal({
  reason,
  level,
  snacksAccepted,
  snacksRefused,
  onRetry,
  onHome,
}: GameOverModalProps) {
  const meta =
    reason === 'TIME_UP'
      ? {
          icon: Clock,
          accent: 'bg-amber-600 ring-amber-400',
          title: 'समय सकियो!',
          desc: 'तिम्रो अनलाइन म्याच छुट्यो! साथीहरू एक्लै खेलिरहेका छन्।',
        }
      : reason === 'ANGER_FULL'
        ? {
            icon: PhoneCall,
            accent: 'bg-red-700 ring-red-500',
            title: 'ममीलाई फोन गयो!',
            desc: 'हजुरआमा एकदमै रिसाउनुभयो! सबै तार थुतेर ममीलाई गुनासो गर्दै हुनुहुन्छ।',
          }
        : {
            icon: Moon,
            accent: 'bg-indigo-700 ring-indigo-400',
            title: 'सोफामा निदाइयो!',
            desc: 'धेरै म:म र दाल-भात खाएर भुसुक्क निदाइयो! म्याच त भोलि नै भयो अब।',
          };

  const Icon = meta.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className={`animate-pop-in w-full max-w-md rounded-3xl bg-[#261810] p-6 text-center text-[#fdf3e4] shadow-2xl ring-4 ${meta.accent.split(' ')[1]}`}>
        <div className={`mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl text-white ${meta.accent.split(' ')[0]}`}>
          <Icon className="h-9 w-9" />
        </div>
        <div className="text-xs font-semibold text-[#cbb08c]">{level.nameNe} · खेल सकियो</div>
        <h2 className="font-display mt-1 text-3xl text-[#fff4dc]">{meta.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#e3ceb0]">{meta.desc}</p>

        <div className="my-4 flex items-center justify-center gap-6 border-y border-[#4a3122] py-3 text-xs text-[#d6be9e]">
          <span>खाएको खाजा: <strong className="font-mono-num text-[#fff4dc]">{snacksAccepted}</strong></span>
          <span>नखाएको खाजा: <strong className="font-mono-num text-[#fff4dc]">{snacksRefused}</strong></span>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onHome}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#3c2619] px-4 py-2.5 text-sm font-bold text-[#f5e3c7] hover:bg-[#4e3221]"
          >
            <Home className="h-4 w-4" />
            <span>मुख्य मेनु</span>
          </button>
          <button
            type="button"
            onClick={onRetry}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#b42336] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#991b2c]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>फेरि प्रयास</span>
          </button>
        </div>
      </div>
    </div>
  );
}
