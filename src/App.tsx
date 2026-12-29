import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Hand } from 'lucide-react';
import { GameHud } from './components/GameHud';
import { MiniGames } from './components/MiniGames';
import { GameOverModal, PauseModal, VictoryModal } from './components/OverlayModals';
import { SnackModal } from './components/SnackModal';
import { TitleScreen } from './components/TitleScreen';
import { gameAudio } from './game/audio';
import {
  buildHudSnapshot,
  completeMiniGame,
  createInitialEngineState,
  setTapTarget,
  stepEngine,
  triggerInteract,
  triggerSnackChoice,
} from './game/engine';
import { LEVELS } from './game/levels';
import { renderGameCanvas } from './game/renderer';
import { loadSaveData, persistSaveData, recordLevelVictory } from './game/storage';
import {
  type ActiveMiniGame,
  type EngineState,
  type GameOverReason,
  type GamePhase,
  type HudSnapshot,
  type LevelId,
  type SaveData,
  type SnackItem,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './game/types';

export default function App() {
  const [save, setSave] = useState<SaveData>(() => {
    const loaded = loadSaveData();
    gameAudio.setMuted(loaded.muted);
    gameAudio.setMusicEnabled(loaded.musicEnabled);
    return loaded;
  });

  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [selectedLevelId, setSelectedLevelId] = useState<LevelId>('living');
  const [activeMiniGame, setActiveMiniGame] = useState<ActiveMiniGame | null>(null);
  const [activeSnack, setActiveSnack] = useState<{
    snack: SnackItem;
    fromFriend?: string | null;
  } | null>(null);
  const [gameOverReason, setGameOverReason] = useState<GameOverReason>('TIME_UP');
  const [victoryStats, setVictoryStats] = useState<{
    stars: number;
    timeUsedSec: number;
    snacksAccepted: number;
    snacksRefused: number;
    mischiefsStopped: number;
    newAchievementIds: string[];
  }>({
    stars: 3,
    timeUsedSec: 0,
    snacksAccepted: 0,
    snacksRefused: 0,
    mischiefsStopped: 0,
    newAchievementIds: [],
  });

  const activeLevel = LEVELS.find((l) => l.id === selectedLevelId) ?? LEVELS[0];
  const nextLevel =
    LEVELS.find((l) => l.order === activeLevel.order + 1) ?? null;

  const engineRef = useRef<EngineState | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const overlayRef = useRef(false);
  const phaseRef = useRef<GamePhase>('TITLE');

  const [hud, setHud] = useState<HudSnapshot>(() =>
    buildHudSnapshot(createInitialEngineState(LEVELS[0]))
  );

  useEffect(() => {
    phaseRef.current = phase;
    gameAudio.setMusicMood(phase === 'PLAYING' ? 'play' : 'title');
  }, [phase]);

  // Start background Nepali folk music on first user gesture (browser autoplay safe)
  useEffect(() => {
    const onFirstGesture = () => {
      gameAudio.startMusic();
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
    window.addEventListener('pointerdown', onFirstGesture, { passive: true });
    window.addEventListener('keydown', onFirstGesture);
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
  }, []);

  useEffect(() => {
    overlayRef.current = Boolean(activeMiniGame || activeSnack);
  }, [activeMiniGame, activeSnack]);

  const finishVictory = useCallback((engine: EngineState) => {
    const timeUsed = engine.level.timeLimitSec - engine.timeRemaining;
    const pctLeft = engine.timeRemaining / engine.level.timeLimitSec;
    const stars = pctLeft > 0.35 && engine.anger < 65 ? 3 : pctLeft > 0.15 ? 2 : 1;
    setSave((prev) => {
      const result = recordLevelVictory(prev, {
        levelId: engine.level.id,
        timeUsedSec: timeUsed,
        finalFullness: engine.fullness,
        finalAnger: engine.anger,
        snacksAccepted: engine.snacksAccepted,
        snacksRefused: engine.snacksRefused,
        mischiefsStopped: engine.mischiefsStopped,
        stars,
      });
      setVictoryStats({
        stars,
        timeUsedSec: timeUsed,
        snacksAccepted: engine.snacksAccepted,
        snacksRefused: engine.snacksRefused,
        mischiefsStopped: engine.mischiefsStopped,
        newAchievementIds: result.newAchievements,
      });
      return result.save;
    });
    setPhase('VICTORY');
  }, []);

  const startLevel = useCallback((levelId: LevelId) => {
    gameAudio.unlock();
    gameAudio.setMusicMood('play');
    gameAudio.startMusic();
    gameAudio.play('click');
    const level = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
    setSelectedLevelId(level.id);
    const fresh = createInitialEngineState(level);
    engineRef.current = fresh;
    setActiveMiniGame(null);
    setActiveSnack(null);
    setHud(buildHudSnapshot(fresh));
    keysRef.current.clear();
    setPhase('PLAYING');
  }, []);

  const handleToggleMute = useCallback(() => {
    setSave((prev) => {
      const muted = !prev.muted;
      gameAudio.setMuted(muted);
      const updated = { ...prev, muted };
      persistSaveData(updated);
      return updated;
    });
  }, []);

  const handleToggleMusic = useCallback(() => {
    gameAudio.unlock();
    setSave((prev) => {
      const musicEnabled = !prev.musicEnabled;
      gameAudio.setMusicEnabled(musicEnabled);
      if (musicEnabled && !prev.muted) {
        gameAudio.startMusic();
      }
      const updated = { ...prev, musicEnabled };
      persistSaveData(updated);
      return updated;
    });
  }, []);

  const handleMiniGameComplete = useCallback(() => {
    const engine = engineRef.current;
    const mg = activeMiniGame;
    setActiveMiniGame(null);
    if (!engine || !mg) return;
    completeMiniGame(engine, mg.lightKey);
    // Process any victory event immediately
    for (const ev of engine.events) {
      if (ev.type === 'PLAY_SOUND') gameAudio.play(ev.sound);
      if (ev.type === 'VICTORY') {
        finishVictory(engine);
      }
    }
    engine.events = [];
    setHud(buildHudSnapshot(engine));
  }, [activeMiniGame, finishVictory]);

  const handleSnackDecision = useCallback((accepted: boolean) => {
    const engine = engineRef.current;
    setActiveSnack(null);
    if (!engine) return;
    triggerSnackChoice(engine, accepted);
    for (const ev of engine.events) {
      if (ev.type === 'PLAY_SOUND') gameAudio.play(ev.sound);
      if (ev.type === 'GAME_OVER') {
        setGameOverReason(ev.reason);
        setPhase('GAME_OVER');
      }
    }
    engine.events = [];
    setHud(buildHudSnapshot(engine));
  }, []);

  const handleQuickInteract = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || phaseRef.current !== 'PLAYING' || overlayRef.current) return;
    gameAudio.unlock();
    triggerInteract(engine);
    for (const ev of engine.events) {
      if (ev.type === 'PLAY_SOUND') gameAudio.play(ev.sound);
      if (ev.type === 'OPEN_MINIGAME') setActiveMiniGame(ev.miniGame);
      if (ev.type === 'VICTORY') {
        finishVictory(engine);
      }
    }
    engine.events = [];
    setHud(buildHudSnapshot(engine));
  }, [finishVictory]);

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current !== 'PLAYING') return;
      const k = e.key.toLowerCase();

      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
      }

      if (k === 'escape' && !overlayRef.current) {
        setPhase('PAUSED');
        return;
      }

      if (k === 'e' && !overlayRef.current && !e.repeat) {
        handleQuickInteract();
        return;
      }

      keysRef.current.add(k);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    const onBlur = () => keysRef.current.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [handleQuickInteract]);

  // Main simulation & canvas render loop
  useEffect(() => {
    if (phase !== 'PLAYING' && phase !== 'PAUSED') return;

    let rafId = 0;
    let lastTs = performance.now();
    let hudTimer = 0;

    const frame = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      const engine = engineRef.current;
      if (engine && phaseRef.current === 'PLAYING') {
        const keys = keysRef.current;
        let dx = 0;
        let dy = 0;
        if (keys.has('w') || keys.has('arrowup')) dy -= 1;
        if (keys.has('s') || keys.has('arrowdown')) dy += 1;
        if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
        if (keys.has('d') || keys.has('arrowright')) dx += 1;

        stepEngine(engine, dt, { dx, dy }, overlayRef.current);

        for (const ev of engine.events) {
          if (ev.type === 'PLAY_SOUND') {
            gameAudio.play(ev.sound);
          } else if (ev.type === 'OPEN_SNACK') {
            setActiveSnack({ snack: ev.snack, fromFriend: ev.fromFriend });
          } else if (ev.type === 'OPEN_MINIGAME') {
            setActiveMiniGame(ev.miniGame);
          } else if (ev.type === 'VICTORY') {
            finishVictory(engine);
          } else if (ev.type === 'GAME_OVER') {
            setGameOverReason(ev.reason);
            setPhase('GAME_OVER');
          }
        }
        engine.events = [];

        hudTimer += dt;
        if (hudTimer >= 0.1) {
          hudTimer = 0;
          setHud(buildHudSnapshot(engine));
        }
      }

      const canvas = canvasRef.current;
      if (canvas && engine) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const targetW = Math.round(WORLD_WIDTH * dpr);
          const targetH = Math.round(WORLD_HEIGHT * dpr);
          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          renderGameCanvas(ctx, engine, ts / 1000);
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase]);

  const handleCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    const canvas = canvasRef.current;
    if (!engine || !canvas || phaseRef.current !== 'PLAYING' || overlayRef.current) return;
    gameAudio.unlock();
    const rect = canvas.getBoundingClientRect();
    const wx = ((e.clientX - rect.left) / rect.width) * WORLD_WIDTH;
    const wy = ((e.clientY - rect.top) / rect.height) * WORLD_HEIGHT;
    setTapTarget(engine, wx, wy);
  };

  if (phase === 'TITLE') {
    return (
      <TitleScreen
        save={save}
        selectedLevel={selectedLevelId}
        onSelectLevel={setSelectedLevelId}
        onStart={startLevel}
        onToggleMute={handleToggleMute}
        onToggleMusic={handleToggleMusic}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#1b110c] text-[#fdf3e4]">
      <GameHud
        level={activeLevel}
        hud={hud}
        muted={save.muted}
        musicEnabled={save.musicEnabled}
        onToggleMute={handleToggleMute}
        onToggleMusic={handleToggleMusic}
        onPause={() => setPhase('PAUSED')}
        onBackTitle={() => setPhase('TITLE')}
      />

      {/* Main arena */}
      <main className="relative flex flex-1 flex-col items-center justify-center p-2 sm:p-4">
        <div className="game-canvas-wrap relative w-full max-w-[1060px] overflow-hidden rounded-2xl bg-[#2a1a12] shadow-2xl ring-2 ring-[#5c3c27]">
          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasPointer}
            className="block aspect-[960/560] w-full cursor-pointer"
          />

          {/* Subtle contextual toast inside canvas bottom edge */}
          {hud.toastNe && (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-3">
              <div className="rounded-xl bg-[#1f140e]/90 px-4 py-1.5 text-center text-sm font-semibold text-amber-200 shadow-lg ring-1 ring-amber-400/40">
                {hud.toastNe}
              </div>
            </div>
          )}
        </div>

        {/* Bottom action bar (great for mobile tap users + clear PC reminder) */}
        <div className="mt-2.5 flex w-full max-w-[1060px] items-center justify-between gap-3 px-1">
          <div className="text-xs text-[#cbb08c]">
            <span className="hidden sm:inline">
              WASD / Arrow हिँड्न · E चलाउन/रोक्न · Q खाजा अस्वीकार गर्न · Esc रोक्न
            </span>
            <span className="sm:hidden">
              कोठामा ट्याप गरेर हिँड्नुहोस्
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {hud.tvOnTimer > 0 && (
              <span className="text-xs font-semibold text-sky-300">
                टिभी: {Math.ceil(hud.tvOnTimer)}s
              </span>
            )}
            {hud.glassesHideTimer > 0 && (
              <span className="text-xs font-semibold text-amber-300">
                चस्मा गायब: {Math.ceil(hud.glassesHideTimer)}s
              </span>
            )}
            {hud.activePrompt && (
              <button
                type="button"
                onClick={handleQuickInteract}
                className={`flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold text-white shadow-md transition-transform active:scale-95 ${
                  hud.activePrompt.urgent
                    ? 'bg-[#b42336] hover:bg-[#991b2c]'
                    : 'bg-[#166534] hover:bg-[#14532d]'
                }`}
              >
                <Hand className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">{hud.activePrompt.actionNe} [E]</span>
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Modals */}
      {activeMiniGame && (
        <MiniGames
          miniGame={activeMiniGame}
          onComplete={handleMiniGameComplete}
          onCancel={() => setActiveMiniGame(null)}
        />
      )}

      {activeSnack && (
        <SnackModal
          snack={activeSnack.snack}
          fromFriend={activeSnack.fromFriend}
          onAccept={() => handleSnackDecision(true)}
          onRefuse={() => handleSnackDecision(false)}
        />
      )}

      {phase === 'PAUSED' && (
        <PauseModal
          onResume={() => setPhase('PLAYING')}
          onRestart={() => startLevel(activeLevel.id)}
          onHome={() => setPhase('TITLE')}
        />
      )}

      {phase === 'VICTORY' && (
        <VictoryModal
          level={activeLevel}
          nextLevel={nextLevel}
          stars={victoryStats.stars}
          timeUsedSec={victoryStats.timeUsedSec}
          snacksAccepted={victoryStats.snacksAccepted}
          snacksRefused={victoryStats.snacksRefused}
          mischiefsStopped={victoryStats.mischiefsStopped}
          newAchievementIds={victoryStats.newAchievementIds}
          onNext={() => nextLevel && startLevel(nextLevel.id)}
          onReplay={() => startLevel(activeLevel.id)}
          onHome={() => setPhase('TITLE')}
        />
      )}

      {phase === 'GAME_OVER' && (
        <GameOverModal
          reason={gameOverReason}
          level={activeLevel}
          snacksAccepted={engineRef.current?.snacksAccepted ?? hud.snacksAccepted}
          snacksRefused={engineRef.current?.snacksRefused ?? hud.snacksRefused}
          onRetry={() => startLevel(activeLevel.id)}
          onHome={() => setPhase('TITLE')}
        />
      )}
    </div>
  );
}
