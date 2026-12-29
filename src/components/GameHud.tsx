import React from 'react';
import {
  Cable,
  Clock,
  Flame,
  KeyRound,
  Music,
  Pause,
  PlugZap,
  Radio,
  Utensils,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { HudSnapshot, LevelConfig, LightKey } from '../game/types';
import { LIGHT_META } from '../game/levels';

interface GameHudProps {
  level: LevelConfig;
  hud: HudSnapshot;
  muted: boolean;
  musicEnabled: boolean;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onPause: () => void;
  onBackTitle: () => void;
}

const LIGHT_ICONS: Record<LightKey, React.ComponentType<{ className?: string }>> = {
  power: PlugZap,
  cable: Cable,
  signal: Radio,
  password: KeyRound,
};

function formatClock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function GameHud({
  level,
  hud,
  muted,
  musicEnabled,
  onToggleMute,
  onToggleMusic,
  onPause,
  onBackTitle,
}: GameHudProps) {
  const urgentTime = hud.timeRemaining <= 20;
  const highAnger = hud.anger >= 70;
  const highFullness = hud.fullness >= 70;

  return (
    <header className="w-full bg-[#24160f]/95 px-3 py-2 text-[#fdf3e4] border-b border-[#4a3122] sm:px-5">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-2.5 sm:flex-nowrap sm:gap-4">
        {/* Left: Level & Timer */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBackTitle}
            className="text-left hover:opacity-80 transition-opacity"
            title="मुख्य मेनु"
          >
            <div className="font-display text-lg leading-none text-[#fff4dc] whitespace-nowrap">
              {level.nameNe}
            </div>
            <div className="mt-0.5 text-[11px] text-[#c8ab87] whitespace-nowrap">
              तह {level.order}/4
            </div>
          </button>

          <div
            className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 font-mono-num text-base font-bold ${
              urgentTime
                ? 'bg-red-900/80 text-red-200 animate-wiggle'
                : 'bg-[#362217] text-amber-300'
            }`}
          >
            <Clock className="h-4 w-4 shrink-0" />
            <span>{formatClock(hud.timeRemaining)}</span>
          </div>
        </div>

        {/* Center: 4 Router Lights (always labeled with text + icon, never hue-only) */}
        <div className="order-3 flex w-full items-center justify-center gap-1.5 sm:order-2 sm:w-auto sm:gap-2">
          {(['power', 'cable', 'signal', 'password'] as LightKey[]).map((key) => {
            const on = hud.lights[key];
            const Icon = LIGHT_ICONS[key];
            return (
              <div
                key={key}
                className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                  on
                    ? 'bg-emerald-950/90 text-emerald-300 ring-1 ring-emerald-500/60'
                    : 'bg-red-950/80 text-red-200 ring-1 ring-red-500/50'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="whitespace-nowrap">{LIGHT_META[key].labelNe}</span>
                <span className="text-[10px] font-bold">{on ? '✓' : '✕'}</span>
              </div>
            );
          })}
        </div>

        {/* Right: Fullness, Anger, Audio, Pause */}
        <div className="order-2 flex items-center gap-3 sm:order-3 shrink-0">
          {/* Fullness meter */}
          <div className="w-20 sm:w-24">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="flex items-center gap-1 text-amber-200">
                <Utensils className="h-3 w-3" /> पेट
              </span>
              <span className={`font-mono-num ${highFullness ? 'text-amber-300' : 'text-[#e5d0b3]'}`}>
                {hud.fullness}%
              </span>
            </div>
            <div className="mt-0.5 h-2 overflow-hidden rounded-full bg-[#3a2519]">
              <div
                className={`h-full transition-all duration-200 ${
                  highFullness ? 'bg-amber-400' : 'bg-amber-600'
                }`}
                style={{ width: `${hud.fullness}%` }}
              />
            </div>
          </div>

          {/* Anger meter */}
          <div className="w-20 sm:w-24">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="flex items-center gap-1 text-rose-200">
                <Flame className="h-3 w-3" /> रिस
              </span>
              <span className={`font-mono-num ${highAnger ? 'text-red-400' : 'text-[#e5d0b3]'}`}>
                {hud.anger}%
              </span>
            </div>
            <div className="mt-0.5 h-2 overflow-hidden rounded-full bg-[#3a2519]">
              <div
                className={`h-full transition-all duration-200 ${
                  highAnger ? 'bg-red-500' : 'bg-rose-700'
                }`}
                style={{ width: `${hud.anger}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicEnabled ? 'नेपाली संगीत बन्द गर्नुहोस्' : 'नेपाली संगीत बजाउनुहोस्'}
            title={musicEnabled ? 'संगीत चालु' : 'संगीत बन्द'}
            className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
              musicEnabled && !muted
                ? 'bg-[#4f2e1d] text-amber-300 hover:bg-[#613924]'
                : 'bg-[#382419] text-[#9b8065] hover:bg-[#4b3123]'
            }`}
          >
            <Music className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'आवाज खोल्नुहोस्' : 'आवाज बन्द गर्नुहोस्'}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#382419] text-[#f5e3c7] hover:bg-[#4b3123]"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onPause}
            aria-label="रोक्नुहोस्"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#382419] text-[#f5e3c7] hover:bg-[#4b3123]"
          >
            <Pause className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
