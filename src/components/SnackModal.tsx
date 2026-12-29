import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import type { SnackItem } from '../game/types';

const GRANDMA_PORTRAIT = '/src/assets/images/grandma_portrait_1798431436980.jpg';

interface SnackModalProps {
  snack: SnackItem;
  fromFriend?: string | null;
  onAccept: () => void;
  onRefuse: () => void;
}

function SnackSvg({ kind }: { kind: SnackItem['kind'] }) {
  switch (kind) {
    case 'momo':
      return (
        <svg viewBox="0 0 120 90" className="h-24 w-32 drop-shadow-md">
          <ellipse cx="60" cy="64" rx="48" ry="18" fill="#d97706" stroke="#78350f" strokeWidth="3" />
          <ellipse cx="60" cy="60" rx="40" ry="13" fill="#fef3c7" />
          {[
            [38, 52],
            [60, 44],
            [82, 52],
            [49, 60],
            [71, 60],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <ellipse cx={cx} cy={cy} rx="13" ry="11" fill="#f7e5c6" stroke="#92400e" strokeWidth="2" />
              <path d={`M${cx - 5} ${cy - 4} Q${cx} ${cy - 9} ${cx + 5} ${cy - 4}`} fill="none" stroke="#92400e" strokeWidth="1.8" />
            </g>
          ))}
          <circle cx="92" cy="62" r="9" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
          <path d="M44 28 Q40 18 46 10 M60 24 Q64 14 58 6 M76 28 Q72 18 78 10" stroke="#e2e8f0" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8" />
        </svg>
      );
    case 'selroti':
      return (
        <svg viewBox="0 0 120 90" className="h-24 w-32 drop-shadow-md">
          <ellipse cx="60" cy="66" rx="46" ry="14" fill="#cbd5e1" stroke="#475569" strokeWidth="2.5" />
          <circle cx="48" cy="48" r="22" fill="none" stroke="#b45309" strokeWidth="11" />
          <circle cx="48" cy="48" r="22" fill="none" stroke="#d97706" strokeWidth="6" />
          <circle cx="72" cy="44" r="20" fill="none" stroke="#92400e" strokeWidth="10" />
          <circle cx="72" cy="44" r="20" fill="none" stroke="#f59e0b" strokeWidth="5" />
        </svg>
      );
    case 'chiya':
      return (
        <svg viewBox="0 0 120 90" className="h-24 w-32 drop-shadow-md">
          <ellipse cx="56" cy="70" rx="40" ry="10" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
          <path d="M78 38 C98 38 98 62 76 60" fill="none" stroke="#fff7ed" strokeWidth="7" strokeLinecap="round" />
          <rect x="34" y="32" width="44" height="36" rx="10" fill="#fff7ed" stroke="#7c2d12" strokeWidth="2.5" />
          <ellipse cx="56" cy="34" rx="20" ry="6" fill="#b47441" />
          <rect x="78" y="64" width="22" height="10" rx="4" fill="#d97706" stroke="#78350f" strokeWidth="2" />
          <path d="M46 22 Q42 12 48 6 M62 22 Q66 12 60 6" stroke="#e2e8f0" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'dalbhat':
      return (
        <svg viewBox="0 0 120 90" className="h-24 w-32 drop-shadow-md">
          <ellipse cx="60" cy="54" rx="50" ry="26" fill="#d4af37" stroke="#713f12" strokeWidth="3" />
          <ellipse cx="48" cy="52" rx="24" ry="17" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.5" />
          <circle cx="84" cy="44" r="12" fill="#eab308" stroke="#854d0e" strokeWidth="2" />
          <circle cx="82" cy="64" r="10" fill="#15803d" stroke="#14532d" strokeWidth="2" />
          <circle cx="66" cy="34" r="7" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" />
        </svg>
      );
    case 'chiura':
      return (
        <svg viewBox="0 0 120 90" className="h-24 w-32 drop-shadow-md">
          <ellipse cx="60" cy="56" rx="46" ry="22" fill="#e5d4b1" stroke="#78350f" strokeWidth="3" />
          <ellipse cx="48" cy="52" rx="22" ry="13" fill="#f5ebcf" />
          <circle cx="78" cy="52" r="14" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="2" />
          <circle cx="75" cy="49" r="3" fill="#fbbf24" />
          <circle cx="82" cy="55" r="2.5" fill="#16a34a" />
        </svg>
      );
  }
}

export function SnackModal({ snack, fromFriend, onAccept, onRefuse }: SnackModalProps) {
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef(0);
  const [portraitFailed, setPortraitFailed] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'e' || k === 'enter') {
        e.preventDefault();
        onAccept();
      } else if (k === 'q' || k === 'escape') {
        e.preventDefault();
        onRefuse();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onAccept, onRefuse]);

  const handlePointerDown = (e: React.PointerEvent) => {
    startXRef.current = e.clientX;
    setIsDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setDragX(e.clientX - startXRef.current);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (Math.abs(dragX) > 95) {
      onRefuse();
    } else {
      setDragX(0);
    }
  };

  const swipePct = Math.min(1, Math.abs(dragX) / 110);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          transform: `translateX(${dragX}px) rotate(${dragX * 0.04}deg)`,
          opacity: 1 - swipePct * 0.35,
        }}
        className={`snack-card-swipe animate-pop-in relative w-full max-w-sm cursor-grab rounded-3xl bg-[#fff7e6] p-5 text-[#2d1a10] shadow-2xl ring-4 ring-[#b42336] active:cursor-grabbing ${
          isDragging ? '' : 'transition-transform duration-200'
        }`}
      >
        {/* Top portrait header */}
        <div className="flex items-center gap-3.5 border-b border-[#e6cfa8] pb-3.5">
          {!portraitFailed ? (
            <img
              src={GRANDMA_PORTRAIT}
              alt="हजुरआमा"
              referrerPolicy="no-referrer"
              onError={() => setPortraitFailed(true)}
              className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-2 ring-[#b42336]"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#b42336] text-2xl font-bold text-white">
              आमा
            </div>
          )}
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#9a2a38]">
              {fromFriend ? `${fromFriend} (हजुरआमाकी साथी)` : 'हजुरआमाको माया'}
            </div>
            <h2 className="font-display text-2xl leading-tight text-[#2d1a10]">
              बाबु, खाजा खाऊ!
            </h2>
          </div>
        </div>

        {/* Snack preview */}
        <div className="my-4 flex flex-col items-center text-center">
          <div className="mb-2 flex items-center justify-center rounded-2xl bg-[#f7e7c4] px-6 py-3">
            <SnackSvg kind={snack.kind} />
          </div>
          <div className="text-xl font-bold text-[#2d1a10]">{snack.nameNe}</div>
          <p className="mt-0.5 text-sm text-[#6b4832]">{snack.shortDescNe}</p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-semibold">
            <span className="text-amber-800">खाने: पेट +{snack.fullnessDelta}% · रिस -{snack.angerRelief}%</span>
            <span className="text-red-700">नखाने: रिस +{snack.angerOnRefuse}%</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onRefuse}
            className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-[#f1d8c7] px-3 py-2.5 text-sm font-bold text-[#8c1d18] transition-colors hover:bg-[#e8c3ad] active:scale-95"
          >
            <X className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">नखाने [Q]</span>
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-[#166534] px-3 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#14532d] active:scale-95"
          >
            <Check className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">खाने [E]</span>
          </button>
        </div>

        {/* Mobile swipe cue */}
        <div className="mt-3 flex items-center justify-center gap-2 text-[11px] font-medium text-[#7b5840]">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>मोबाइलमा कार्ड स्वाइप गरेर अस्वीकार गर्नुहोस्</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </div>
      </div>
    </div>
  );
}
