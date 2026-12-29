import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Delete, Radio, RotateCcw, Cable, KeyRound, X } from 'lucide-react';
import type { ActiveMiniGame } from '../game/types';
import { gameAudio } from '../game/audio';

interface MiniGamesProps {
  miniGame: ActiveMiniGame;
  onComplete: () => void;
  onCancel: () => void;
}

const WIRE_DEFS = [
  { id: 'red', labelNe: 'रातो', sym: '▲', color: '#dc2626', light: '#fca5a5' },
  { id: 'blue', labelNe: 'निलो', sym: '●', color: '#2563eb', light: '#93c5fd' },
  { id: 'green', labelNe: 'हरियो', sym: '■', color: '#16a34a', light: '#86efac' },
  { id: 'yellow', labelNe: 'पहेँलो', sym: '◆', color: '#eab308', light: '#fde047' },
] as const;

type WireId = (typeof WIRE_DEFS)[number]['id'];

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function CableMatchGame({ onComplete }: { onComplete: () => void }) {
  const rightOrder = useMemo(() => shuffle(WIRE_DEFS.map((w) => w.id)), []);
  const [selectedLeft, setSelectedLeft] = useState<WireId | null>(null);
  const [matched, setMatched] = useState<WireId[]>([]);
  const [wrongPair, setWrongPair] = useState<string | null>(null);

  const handleLeft = (id: WireId) => {
    if (matched.includes(id)) return;
    gameAudio.play('click');
    setSelectedLeft(id);
    setWrongPair(null);
  };

  const handleRight = (rightId: WireId) => {
    if (!selectedLeft || matched.includes(rightId)) return;
    if (selectedLeft === rightId) {
      gameAudio.play('cableSnap');
      const next = [...matched, rightId];
      setMatched(next);
      setSelectedLeft(null);
      if (next.length === WIRE_DEFS.length) {
        setTimeout(onComplete, 260);
      }
    } else {
      gameAudio.play('typeError');
      setWrongPair(`${selectedLeft}-${rightId}`);
      setSelectedLeft(null);
      setTimeout(() => setWrongPair(null), 420);
    }
  };

  const svgRows = useMemo(() => {
    return matched.map((id) => {
      const lIdx = WIRE_DEFS.findIndex((w) => w.id === id);
      const rIdx = rightOrder.indexOf(id);
      const wire = WIRE_DEFS[lIdx];
      const y1 = 28 + lIdx * 58;
      const y2 = 28 + rIdx * 58;
      return { id, y1, y2, color: wire.color };
    });
  }, [matched, rightOrder]);

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#e8d5bc]">
        बायाँको तार र दायाँको मिल्ने रङ/चिन्हमा ट्याप वा क्लिक गरेर जोड्नुहोस्।
      </p>

      <div className="relative grid grid-cols-[1fr_92px_1fr] items-center gap-1 py-2">
        {/* Left ports */}
        <div className="flex flex-col gap-2.5">
          {WIRE_DEFS.map((w) => {
            const done = matched.includes(w.id);
            const active = selectedLeft === w.id;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => handleLeft(w.id)}
                disabled={done}
                className={`flex min-h-[48px] items-center justify-between rounded-xl px-3.5 py-2 text-sm font-semibold transition-transform active:scale-95 ${
                  done
                    ? 'bg-emerald-950/60 text-emerald-300 opacity-80'
                    : active
                      ? 'bg-[#fff4dc] text-[#23140b] ring-4 ring-amber-400 scale-[1.03]'
                      : 'bg-[#3b2519] text-[#fdf3e4] hover:bg-[#4b3122]'
                }`}
              >
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <span
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold text-white shadow-sm"
                    style={{ backgroundColor: w.color }}
                  >
                    {w.sym}
                  </span>
                  {w.labelNe}
                </span>
                {done ? <Check className="h-4 w-4 text-emerald-400" /> : <span className="text-xs opacity-60">●</span>}
              </button>
            );
          })}
        </div>

        {/* Wire connections */}
        <svg viewBox="0 0 92 232" className="h-[232px] w-full overflow-visible" aria-hidden="true">
          {svgRows.map((row) => (
            <path
              key={row.id}
              d={`M 0 ${row.y1} C 46 ${row.y1}, 46 ${row.y2}, 92 ${row.y2}`}
              fill="none"
              stroke={row.color}
              strokeWidth="7"
              strokeLinecap="round"
            />
          ))}
        </svg>

        {/* Right ports */}
        <div className="flex flex-col gap-2.5">
          {rightOrder.map((id) => {
            const w = WIRE_DEFS.find((d) => d.id === id)!;
            const done = matched.includes(id);
            const isWrong = wrongPair?.endsWith(`-${id}`);
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleRight(id)}
                disabled={done}
                className={`flex min-h-[48px] items-center justify-between rounded-xl px-3.5 py-2 text-sm font-semibold transition-transform active:scale-95 ${
                  done
                    ? 'bg-emerald-950/60 text-emerald-300 opacity-80'
                    : isWrong
                      ? 'bg-red-900/80 text-white animate-wiggle'
                      : selectedLeft
                        ? 'bg-[#4f3425] text-[#fdf3e4] hover:bg-[#62412e] ring-2 ring-amber-300/40'
                        : 'bg-[#3b2519] text-[#fdf3e4]'
                }`}
              >
                <span className="text-xs opacity-60">{done ? '✓' : '○'}</span>
                <span className="flex items-center gap-2 whitespace-nowrap">
                  {w.labelNe}
                  <span
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold text-white shadow-sm"
                    style={{ backgroundColor: w.color }}
                  >
                    {w.sym}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-[#d6be9e]">
        <span>जोडिएको तार: <strong className="font-mono-num text-[#fff4dc]">{matched.length}/4</strong></span>
        <span>सबै मिलेपछि तार बत्ती हरियो हुन्छ</span>
      </div>
    </div>
  );
}

function SignalFinderGame({ onComplete }: { onComplete: () => void }) {
  const target = useMemo(
    () => ({
      x: 24 + Math.random() * 52,
      y: 24 + Math.random() * 52,
    }),
    []
  );
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [holdPct, setHoldPct] = useState(0);
  const padRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const doneRef = useRef(false);
  const pingRef = useRef(0);

  const distPct = Math.hypot(pos.x - target.x, pos.y - target.y);
  const strength = Math.max(0, Math.min(100, Math.round(100 - distPct * 1.95)));
  const lockedZone = strength >= 84;

  useEffect(() => {
    const id = window.setInterval(() => {
      if (doneRef.current) return;
      if (lockedZone) {
        setHoldPct((prev) => {
          const next = Math.min(100, prev + 8);
          if (next >= 100 && !doneRef.current) {
            doneRef.current = true;
            window.setTimeout(onComplete, 180);
          }
          return next;
        });
      } else {
        setHoldPct((prev) => Math.max(0, prev - 5));
      }
      pingRef.current += 1;
      if (pingRef.current % 3 === 0) {
        gameAudio.play('radarPing', strength / 100);
      }
    }, 90);
    return () => window.clearInterval(id);
  }, [lockedZone, onComplete, strength]);

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(8, Math.min(92, ((clientY - rect.top) / rect.height) * 100));
    setPos({ x, y });
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#e8d5bc]">
        पहेँलो एन्टेना थोप्लालाई घिसारेर वा ट्याप गरेर सबैभन्दा राम्रो सिग्नल (८४%+) भएको ठाउँमा एकछिन अड्याउनुहोस्।
      </p>

      <div
        ref={padRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          updateFromClient(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClient(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative mx-auto h-56 w-full cursor-crosshair overflow-hidden rounded-2xl bg-[#10261e] ring-2 ring-[#2f6f55] touch-none"
      >
        {/* Radar circles */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-44 w-44 rounded-full border border-emerald-400/20" />
        </div>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-28 w-28 rounded-full border border-emerald-400/30" />
        </div>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-14 w-14 rounded-full border border-emerald-400/40" />
        </div>

        {/* Heat glow around hidden sweet spot proportional to strength */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-150"
          style={{
            background: `radial-gradient(circle at ${pos.x}% ${pos.y}%, ${
              lockedZone ? 'rgba(16,185,129,0.45)' : 'rgba(245,158,11,0.22)'
            }, transparent 45%)`,
          }}
        />

        {/* Antenna puck */}
        <div
          className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full border-2 shadow-lg transition-colors ${
            lockedZone
              ? 'border-emerald-200 bg-emerald-500 text-white'
              : 'border-amber-200 bg-amber-500 text-[#23140b]'
          }`}
          style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
        >
          <Radio className="h-6 w-6" />
        </div>
      </div>

      {/* Signal strength bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-[#e8d5bc]">सिग्नल शक्ति</span>
          <span className={`font-mono-num ${lockedZone ? 'text-emerald-400' : 'text-amber-300'}`}>
            {strength}% {lockedZone ? '· गज्जब!' : ''}
          </span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-[#19221d]">
          <div
            className={`h-full transition-all duration-100 ${lockedZone ? 'bg-emerald-500' : 'bg-amber-400'}`}
            style={{ width: `${strength}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-[#d6be9e]">
          <span>लक हुँदैछ</span>
          <span className="font-mono-num text-[#fff4dc]">{holdPct}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[#311f15]">
          <div
            className="h-full bg-emerald-400 transition-all duration-75"
            style={{ width: `${holdPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function PasswordEntryGame({
  target,
  onComplete,
}: {
  target: string;
  onComplete: () => void;
}) {
  const [typed, setTyped] = useState('');
  const [errorFlash, setErrorFlash] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleChange = (val: string) => {
    const cleaned = val.slice(0, target.length);
    setTyped(cleaned);
    if (cleaned === target) {
      gameAudio.play('fixLight');
      setTimeout(onComplete, 200);
      return;
    }
    if (cleaned.length > 0 && !target.startsWith(cleaned)) {
      gameAudio.play('typeError');
      setErrorFlash(true);
      setTimeout(() => setErrorFlash(false), 250);
    } else {
      gameAudio.play('typeKey');
    }
  };

  // Show tappable hint chunks for super easy mobile typing too!
  const chunks = useMemo(() => {
    const mid = Math.ceil(target.length / 2);
    return [target.slice(0, mid), target.slice(mid)];
  }, [target]);

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#e8d5bc]">
        हजुरआमाको राउटरको लामो पासवर्ड ठीकसँग टाइप गर्नुहोस् (अक्षर सानो-ठुलो ध्यान दिनुहोस्!):
      </p>

      <div className="rounded-xl bg-[#1a100b] p-4 text-center ring-1 ring-[#6c4832]">
        <div className="text-xs text-[#cbb08c]">राउटर पछाडि लेखिएको पासवर्ड</div>
        <div className="mt-1.5 font-mono-num text-2xl font-bold tracking-wider text-amber-300 select-all">
          {target.split('').map((ch, idx) => {
            const matched = typed[idx] === ch;
            const wrong = typed[idx] !== undefined && typed[idx] !== ch;
            return (
              <span
                key={`${ch}-${idx}`}
                className={
                  matched
                    ? 'text-emerald-400'
                    : wrong
                      ? 'text-red-400 underline'
                      : 'text-amber-200'
                }
              >
                {ch}
              </span>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={typed}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="यहाँ पासवर्ड लेख्नुहोस्..."
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={`w-full rounded-xl bg-[#fff7e6] px-4 py-3 font-mono-num text-lg font-bold text-[#23140b] outline-none ring-2 transition-colors ${
            errorFlash ? 'ring-red-500 animate-wiggle' : 'ring-amber-500/70 focus:ring-amber-400'
          }`}
        />
        <button
          type="button"
          onClick={() => handleChange(typed.slice(0, -1))}
          aria-label="मेटाउनुहोस्"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#40281b] text-[#f5e6cf] hover:bg-[#523524]"
        >
          <Delete className="h-5 w-5" />
        </button>
      </div>

      {/* Quick tap-assist for mobile users */}
      <div className="space-y-1.5">
        <div className="text-xs text-[#cbb08c]">मोबाइल सहज बटन (ट्याप गरेर थप्न मिल्छ):</div>
        <div className="flex flex-wrap gap-2">
          {chunks.map((chunk, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                if (i === 0) handleChange(chunk);
                else handleChange((typed.startsWith(chunks[0]) ? chunks[0] : typed) + chunk);
              }}
              className="rounded-lg bg-[#3c2619] px-3.5 py-2 font-mono-num text-sm font-semibold text-amber-200 hover:bg-[#513423] active:scale-95"
            >
              {chunk}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTyped('')}
            className="flex items-center gap-1 rounded-lg bg-[#2e1d13] px-3 py-2 text-xs font-semibold text-[#d9c3a5] hover:bg-[#442c1d]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            फेरि
          </button>
        </div>
      </div>
    </div>
  );
}

export function MiniGames({ miniGame, onComplete, onCancel }: MiniGamesProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const title =
    miniGame.type === 'cables'
      ? 'तार मिलाउने'
      : miniGame.type === 'signal'
        ? 'राम्रो सिग्नल खोज्ने'
        : 'वाइ-फाइ पासवर्ड हान्ने';

  const Icon =
    miniGame.type === 'cables'
      ? Cable
      : miniGame.type === 'signal'
        ? Radio
        : KeyRound;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="animate-pop-in w-full max-w-md rounded-2xl bg-[#2a1b12] p-5 text-[#fdf3e4] shadow-2xl ring-2 ring-[#b98249]/50">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#b42336] text-white">
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-2xl leading-tight text-[#fff4dc]">{title}</h2>
              <p className="text-xs text-[#cbb08c]">बत्ती हरियो पार्ने मिनी-गेम</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="बन्द गर्नुहोस्"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3d281c] text-[#f5e6cf] hover:bg-[#523626]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {miniGame.type === 'cables' && <CableMatchGame onComplete={onComplete} />}
        {miniGame.type === 'signal' && <SignalFinderGame onComplete={onComplete} />}
        {miniGame.type === 'password' && (
          <PasswordEntryGame
            target={miniGame.passwordTarget ?? 'Chiya2082'}
            onComplete={onComplete}
          />
        )}
      </div>
    </div>
  );
}
