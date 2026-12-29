import { GRANDMA_LINES, LIGHT_META, pickRandom, SNACKS } from './levels';
import {
  type ActiveMiniGame,
  type EngineEvent,
  type EngineState,
  type GameOverReason,
  type HudSnapshot,
  type InteractionPrompt,
  type LevelConfig,
  type LightKey,
  type Particle,
  type RoomObject,
  type Vec2,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './types';

const WALL_TOP = 92;
const WALL_BOTTOM = WORLD_HEIGHT - 28;
const WALL_LEFT = 54;
const WALL_RIGHT = WORLD_WIDTH - 54;

export function createInitialEngineState(level: LevelConfig): EngineState {
  const routerObj = level.objects.find((o) => o.kind === 'router');
  const rx = routerObj ? routerObj.x + routerObj.w / 2 : level.routerHome.x;
  const ry = routerObj ? routerObj.y + routerObj.h / 2 : level.routerHome.y;

  const friendNames = ['माइली आमा', 'कमला काकी'];
  const friendSarColors = ['#d97706', '#7c3aed'];
  const friends =
    level.hasFriends && level.friendSpawns
      ? level.friendSpawns.map((pos, idx) => ({
          id: idx,
          nameNe: friendNames[idx % friendNames.length],
          x: pos.x,
          y: pos.y,
          homeX: pos.x,
          homeY: pos.y,
          sariColor: friendSarColors[idx % friendSarColors.length],
          walkPhase: idx * 1.4,
          speechNe: null,
          speechTimer: 0,
          offerCooldown: 14 + idx * 13,
        }))
      : [];

  return {
    level,
    timeRemaining: level.timeLimitSec,
    elapsed: 0,
    fullness: 8,
    anger: 10,
    player: {
      x: level.playerStart.x,
      y: level.playerStart.y,
      vx: 0,
      vy: 0,
      radius: 19,
      facing: 0,
      walkPhase: 0,
      tapTarget: null,
      tapInteractId: null,
      speechNe: 'म्याच सुरु हुँदैछ!',
      speechTimer: 2.8,
      carryRouter: false,
    },
    router: {
      lights: {
        power: false,
        cable: false,
        signal: false,
        password: false,
      },
      x: rx,
      y: ry,
      inCupboard: false,
      dustedTimer: 0,
      powerUnplugged: true,
      cableChewed: false,
      signalStolen: false,
    },
    grandma: {
      x: level.grandmaStart.x,
      y: level.grandmaStart.y,
      vx: 0,
      vy: 0,
      radius: 21,
      facing: Math.PI,
      state: 'PATROL',
      stateTimer: 4,
      mischiefTarget: null,
      mischiefProgress: 0,
      targetPos: { x: 640, y: 240 },
      walkPhase: 0,
      speechNe: pickRandom(GRANDMA_LINES.patrol),
      speechTimer: 3.2,
      glassesHidden: false,
      snackCooldown: Math.max(9, level.snackIntervalSec * 0.58),
      mischiefCooldown: level.mischiefIntervalSec,
      hasTray: false,
    },
    cat: {
      active: level.hasCat,
      x: level.catSpawn?.x ?? 120,
      y: level.catSpawn?.y ?? 450,
      radius: 14,
      state: 'IDLE',
      stateTimer: 6,
      chewProgress: 0,
      targetPos: { x: rx + 26, y: ry + 48 },
      walkPhase: 0,
      speechNe: null,
    },
    neighbor: {
      active: level.hasNeighbor,
      x: level.neighborPos?.x ?? 850,
      y: level.neighborPos?.y ?? 190,
      state: 'HIDDEN',
      stateTimer: 8,
      stealProgress: 0,
      speechNe: null,
    },
    friends,
    tvOnTimer: 0,
    tvCooldown: 0,
    glassesHideTimer: 0,
    glassesCooldown: 0,
    cookerSteamTimer: 0,
    cookerSteamInterval: 11,
    pendingSnack: null,
    pendingSnackFromFriend: null,
    snacksAccepted: 0,
    snacksRefused: 0,
    mischiefsStopped: 0,
    activePrompt: null,
    particles: [],
    tapIndicator: null,
    screenShake: 0,
    toastNe: 'प्लग जोडेर राउटरको ४ बत्ती हरियो पार!',
    toastTimer: 4.5,
    events: [],
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

function pushParticle(state: EngineState, p: Particle) {
  if (state.particles.length > 90) {
    state.particles.shift();
  }
  state.particles.push(p);
}

function setToast(state: EngineState, text: string, duration = 2.8) {
  state.toastNe = text;
  state.toastTimer = duration;
}

function setGrandmaSpeech(state: EngineState, text: string, duration = 2.9) {
  state.grandma.speechNe = text;
  state.grandma.speechTimer = duration;
}

function setPlayerSpeech(state: EngineState, text: string, duration = 2.4) {
  state.player.speechNe = text;
  state.player.speechTimer = duration;
}

function resolveCircleObjects(
  pos: Vec2,
  radius: number,
  objects: RoomObject[],
  ignoreKinds: RoomObject['kind'][] = []
) {
  pos.x = clamp(pos.x, WALL_LEFT + radius, WALL_RIGHT - radius);
  pos.y = clamp(pos.y, WALL_TOP + radius, WALL_BOTTOM - radius);

  for (const obj of objects) {
    if (!obj.solid || ignoreKinds.includes(obj.kind)) continue;
    const closestX = clamp(pos.x, obj.x, obj.x + obj.w);
    const closestY = clamp(pos.y, obj.y, obj.y + obj.h);
    const dx = pos.x - closestX;
    const dy = pos.y - closestY;
    const dSq = dx * dx + dy * dy;
    if (dSq < radius * radius) {
      const d = Math.sqrt(dSq);
      if (d > 0.001) {
        const push = radius - d;
        pos.x += (dx / d) * push;
        pos.y += (dy / d) * push;
      } else {
        // Inside rect fallback
        const toLeft = Math.abs(pos.x - obj.x);
        const toRight = Math.abs(obj.x + obj.w - pos.x);
        const toTop = Math.abs(pos.y - obj.y);
        const toBottom = Math.abs(obj.y + obj.h - pos.y);
        const m = Math.min(toLeft, toRight, toTop, toBottom);
        if (m === toLeft) pos.x = obj.x - radius;
        else if (m === toRight) pos.x = obj.x + obj.w + radius;
        else if (m === toTop) pos.y = obj.y - radius;
        else pos.y = obj.y + obj.h + radius;
      }
    }
  }
}

function findObj(state: EngineState, kind: RoomObject['kind']): RoomObject | undefined {
  return state.level.objects.find((o) => o.kind === kind);
}

function objCenter(obj: RoomObject): Vec2 {
  return { x: obj.x + obj.w / 2, y: obj.y + obj.h / 2 };
}

function getStandingPointForObject(obj: RoomObject): Vec2 {
  const c = objCenter(obj);
  if (obj.y < 140) {
    return { x: c.x, y: obj.y + obj.h + 36 };
  }
  if (obj.x < 170) {
    return { x: obj.x + obj.w + 38, y: c.y };
  }
  if (obj.x > WORLD_WIDTH - 220) {
    return { x: obj.x - 38, y: c.y };
  }
  return { x: c.x, y: obj.y + obj.h + 36 };
}

export function setTapTarget(state: EngineState, worldX: number, worldY: number) {
  const tx = clamp(worldX, WALL_LEFT + 12, WALL_RIGHT - 12);
  const ty = clamp(worldY, WALL_TOP + 12, WALL_BOTTOM - 12);
  state.tapIndicator = { x: tx, y: ty, life: 0.45 };

  // Check if player tapped directly on Grandma, Cat, Neighbor, or an interactive object
  if (
    state.grandma.state === 'MISCHIEF' &&
    dist(tx, ty, state.grandma.x, state.grandma.y) < 46
  ) {
    state.player.tapTarget = { x: state.grandma.x, y: state.grandma.y };
    state.player.tapInteractId = 'grandma';
    return;
  }

  if (
    state.cat.active &&
    (state.cat.state === 'CHEWING' || state.cat.state === 'STALK') &&
    dist(tx, ty, state.cat.x, state.cat.y) < 42
  ) {
    state.player.tapTarget = { x: state.cat.x, y: state.cat.y };
    state.player.tapInteractId = 'cat';
    return;
  }

  if (
    state.neighbor.active &&
    (state.neighbor.state === 'PEEKING' || state.neighbor.state === 'STEALING') &&
    dist(tx, ty, state.neighbor.x, state.neighbor.y) < 58
  ) {
    state.player.tapTarget = { x: state.neighbor.x - 38, y: state.neighbor.y + 18 };
    state.player.tapInteractId = 'neighbor';
    return;
  }

  for (const obj of state.level.objects) {
    if (!obj.interactive) continue;
    const pad = 22;
    if (
      tx >= obj.x - pad &&
      tx <= obj.x + obj.w + pad &&
      ty >= obj.y - pad &&
      ty <= obj.y + obj.h + pad
    ) {
      state.player.tapTarget = getStandingPointForObject(obj);
      state.player.tapInteractId = obj.id;
      return;
    }
  }

  state.player.tapTarget = { x: tx, y: ty };
  state.player.tapInteractId = null;
}

function getNextBrokenLight(state: EngineState): LightKey | null {
  if (!state.router.lights.power || state.router.powerUnplugged) return 'power';
  if (!state.router.lights.cable || state.router.cableChewed) return 'cable';
  if (!state.router.lights.signal || state.router.signalStolen) return 'signal';
  if (!state.router.lights.password) return 'password';
  return null;
}

function openMiniGameForLight(state: EngineState, lightKey: LightKey) {
  if (lightKey === 'power') {
    state.router.powerUnplugged = false;
    state.router.lights.power = true;
    state.events.push({ type: 'PLAY_SOUND', sound: 'fixLight' });
    setToast(state, 'पावर बत्ती हरियो भयो!');
    setPlayerSpeech(state, 'पावर आयो!');
    spawnSparkles(state, state.router.x, state.router.y - 16, '#10b981', 12);
    checkVictory(state);
    return;
  }
  const type: ActiveMiniGame['type'] =
    lightKey === 'cable' ? 'cables' : lightKey === 'signal' ? 'signal' : 'password';
  const passwordTarget =
    type === 'password' ? pickRandom(state.level.passwordPool) : undefined;
  state.events.push({
    type: 'OPEN_MINIGAME',
    miniGame: { type, lightKey, passwordTarget },
  });
}

function spawnSparkles(state: EngineState, x: number, y: number, color: string, count = 10) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const spd = 45 + Math.random() * 75;
    pushParticle(state, {
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 20,
      life: 0.45 + Math.random() * 0.3,
      maxLife: 0.75,
      size: 4 + Math.random() * 4,
      color,
      kind: 'spark',
    });
  }
}

export function completeMiniGame(state: EngineState, lightKey: LightKey) {
  state.router.lights[lightKey] = true;
  if (lightKey === 'cable') state.router.cableChewed = false;
  if (lightKey === 'signal') state.router.signalStolen = false;
  state.events.push({ type: 'PLAY_SOUND', sound: 'fixLight' });
  spawnSparkles(state, state.router.x, state.router.y - 12, '#10b981', 16);
  setToast(state, `${LIGHT_META[lightKey].labelNe} बत्ती हरियो भयो!`);
  setPlayerSpeech(state, 'गज्जब! एक कदम नजिक!');
  checkVictory(state);
}

export function triggerSnackChoice(state: EngineState, accepted: boolean) {
  const snack = state.pendingSnack;
  if (!snack) return;
  const fromFriend = state.pendingSnackFromFriend;
  state.pendingSnack = null;
  state.pendingSnackFromFriend = null;

  if (accepted) {
    state.snacksAccepted += 1;
    state.fullness = clamp(state.fullness + snack.fullnessDelta, 0, 100);
    state.anger = clamp(state.anger - snack.angerRelief, 0, 100);
    state.events.push({ type: 'PLAY_SOUND', sound: 'snackAccept' });
    pushParticle(state, {
      x: state.grandma.x,
      y: state.grandma.y - 36,
      vx: 0,
      vy: -35,
      life: 1.1,
      maxLife: 1.1,
      size: 14,
      color: '#ef4444',
      kind: 'heart',
      text: '♥',
    });
    setGrandmaSpeech(state, pickRandom(GRANDMA_LINES.snackHappy), 3.0);
    setPlayerSpeech(state, 'मिठो छ, अलि अघाइयो...', 2.6);
    setToast(
      state,
      `${snack.nameNe} खाइयो! पेट +${snack.fullnessDelta}% · रिस -${snack.angerRelief}%`
    );
    if (!fromFriend) {
      state.grandma.hasTray = false;
      state.grandma.state = 'PATROL';
      state.grandma.snackCooldown = state.level.snackIntervalSec;
      state.grandma.targetPos = { x: 640, y: 270 };
    }
    if (state.fullness >= 100) {
      triggerGameOver(state, 'FULLNESS_FULL');
    }
  } else {
    state.snacksRefused += 1;
    state.anger = clamp(state.anger + snack.angerOnRefuse, 0, 100);
    state.screenShake = Math.max(state.screenShake, 7);
    state.events.push({ type: 'PLAY_SOUND', sound: 'snackRefuse' });
    pushParticle(state, {
      x: state.grandma.x,
      y: state.grandma.y - 38,
      vx: (Math.random() - 0.5) * 18,
      vy: -42,
      life: 1.1,
      maxLife: 1.1,
      size: 16,
      color: '#dc2626',
      kind: 'anger',
      text: '!',
    });
    setGrandmaSpeech(state, pickRandom(GRANDMA_LINES.snackAngry), 3.2);
    setToast(
      state,
      `खाजा अस्वीकार! हजुरआमाको रिस +${snack.angerOnRefuse}%`
    );
    if (!fromFriend) {
      state.grandma.hasTray = false;
      state.grandma.state = 'ANGRY';
      state.grandma.stateTimer = 1.6;
      state.grandma.snackCooldown = Math.max(10, state.level.snackIntervalSec * 0.85);
    }
    if (state.anger >= 100) {
      triggerGameOver(state, 'ANGER_FULL');
    }
  }
}

function triggerGameOver(state: EngineState, reason: GameOverReason) {
  if (reason === 'TIME_UP') {
    state.events.push({ type: 'PLAY_SOUND', sound: 'gameOverTime' });
  } else if (reason === 'ANGER_FULL') {
    state.events.push({ type: 'PLAY_SOUND', sound: 'gameOverAnger' });
  } else {
    state.events.push({ type: 'PLAY_SOUND', sound: 'gameOverSleep' });
  }
  state.events.push({ type: 'GAME_OVER', reason });
}

function checkVictory(state: EngineState) {
  const { lights, inCupboard, powerUnplugged, cableChewed, signalStolen } = state.router;
  if (
    lights.power &&
    lights.cable &&
    lights.signal &&
    lights.password &&
    !inCupboard &&
    !powerUnplugged &&
    !cableChewed &&
    !signalStolen &&
    !state.player.carryRouter
  ) {
    state.events.push({ type: 'PLAY_SOUND', sound: 'victory' });
    state.events.push({ type: 'VICTORY' });
  }
}

function computeActivePrompt(state: EngineState): InteractionPrompt | null {
  const p = state.player;

  // Intercept Grandma mischief
  if (
    state.grandma.state === 'MISCHIEF' &&
    dist(p.x, p.y, state.grandma.x, state.grandma.y) < 92
  ) {
    return {
      id: 'grandma',
      labelNe: 'हजुरआमा',
      actionNe: 'रोक्नुहोस्',
      x: state.grandma.x,
      y: state.grandma.y - 44,
      kind: 'grandma',
      urgent: true,
    };
  }

  // Shoo Cat
  if (
    state.cat.active &&
    (state.cat.state === 'CHEWING' || state.cat.state === 'STALK') &&
    dist(p.x, p.y, state.cat.x, state.cat.y) < 88
  ) {
    return {
      id: 'cat',
      labelNe: 'बिरालो',
      actionNe: 'भगाउनुहोस्',
      x: state.cat.x,
      y: state.cat.y - 30,
      kind: 'cat',
      urgent: state.cat.state === 'CHEWING',
    };
  }

  // Shoo Neighbor
  if (
    state.neighbor.active &&
    (state.neighbor.state === 'PEEKING' || state.neighbor.state === 'STEALING') &&
    dist(p.x, p.y, state.neighbor.x, state.neighbor.y) < 118
  ) {
    return {
      id: 'neighbor',
      labelNe: 'छिमेकी',
      actionNe: 'धपाउनुहोस्',
      x: state.neighbor.x,
      y: state.neighbor.y - 40,
      kind: 'neighbor',
      urgent: true,
    };
  }

  let best: { prompt: InteractionPrompt; score: number } | null = null;
  for (const obj of state.level.objects) {
    if (!obj.interactive) continue;
    const c = objCenter(obj);
    const d = dist(p.x, p.y, c.x, c.y);
    if (d > obj.interactRadius) continue;

    let actionNe = 'चलाउनुहोस्';
    let urgent = false;
    let priority = 0;

    if (obj.kind === 'router') {
      if (state.player.carryRouter) {
        actionNe = 'राउटर राख्नुहोस्';
        urgent = true;
        priority = 100;
      } else if (state.router.inCupboard) {
        actionNe = 'दराजमा छ!';
        priority = -10;
      } else {
        const next = getNextBrokenLight(state);
        if (next === 'power') {
          actionNe = 'प्लग जोड्नू';
          priority = 40;
        } else if (next) {
          actionNe = `${LIGHT_META[next].labelNe} मिलाउनुहोस्`;
          urgent = true;
          priority = 80;
        } else {
          actionNe = 'सबै हरियो छ!';
          priority = -50;
        }
      }
    } else if (obj.kind === 'plug') {
      if (state.router.powerUnplugged || !state.router.lights.power) {
        actionNe = 'प्लग जोड्नुहोस्';
        urgent = true;
        priority = 95;
      } else {
        continue;
      }
    } else if (obj.kind === 'cupboard') {
      if (state.router.inCupboard) {
        actionNe = 'राउटर निकाल्नुहोस्';
        urgent = true;
        priority = 98;
      } else {
        continue;
      }
    } else if (obj.kind === 'tv') {
      if (state.tvCooldown <= 0 && state.tvOnTimer <= 0) {
        actionNe = 'सिरियल लगाउनुहोस्';
        priority = 55;
      } else {
        continue;
      }
    } else if (obj.kind === 'glasses') {
      if (state.glassesCooldown <= 0 && state.glassesHideTimer <= 0) {
        actionNe = 'चस्मा लुकाउनुहोस्';
        priority = 55;
      } else {
        continue;
      }
    }

    if (priority < 0) continue;
    const score = priority - d * 0.25;
    if (!best || score > best.score) {
      best = {
        score,
        prompt: {
          id: obj.id,
          labelNe: obj.labelNe,
          actionNe,
          x: c.x,
          y: obj.y - 12,
          kind: obj.kind as InteractionPrompt['kind'],
          urgent,
        },
      };
    }
  }

  return best?.prompt ?? null;
}

export function triggerInteract(state: EngineState, forcedId?: string): boolean {
  const prompt = forcedId
    ? (() => {
        const cur = computeActivePrompt(state);
        if (cur && cur.id === forcedId) return cur;
        return cur;
      })()
    : state.activePrompt;

  if (!prompt) return false;

  if (prompt.kind === 'grandma') {
    state.grandma.state = 'PATROL';
    state.grandma.mischiefProgress = 0;
    state.grandma.mischiefTarget = null;
    state.grandma.mischiefCooldown = state.level.mischiefIntervalSec;
    state.mischiefsStopped += 1;
    state.events.push({ type: 'PLAY_SOUND', sound: 'click' });
    setGrandmaSpeech(state, pickRandom(GRANDMA_LINES.stopped), 2.8);
    setToast(state, 'हजुरआमालाई समयमै रोकियो!');
    spawnSparkles(state, state.grandma.x, state.grandma.y - 18, '#fbbf24', 10);
    return true;
  }

  if (prompt.kind === 'cat') {
    state.cat.state = 'FLEE';
    state.cat.stateTimer = 2.6;
    state.cat.chewProgress = 0;
    state.cat.speechNe = 'म्याउँ!';
    state.events.push({ type: 'PLAY_SOUND', sound: 'catMeow' });
    setToast(state, 'बिरालोलाई भगाइयो!');
    return true;
  }

  if (prompt.kind === 'neighbor') {
    state.neighbor.state = 'SCARED';
    state.neighbor.stateTimer = 9;
    state.neighbor.stealProgress = 0;
    state.neighbor.speechNe = 'ओहो, देखिएँ!';
    state.events.push({ type: 'PLAY_SOUND', sound: 'neighborShoo' });
    setToast(state, 'छिमेकी भाग्यो!');
    return true;
  }

  if (prompt.kind === 'plug') {
    openMiniGameForLight(state, 'power');
    return true;
  }

  if (prompt.kind === 'cupboard' && state.router.inCupboard) {
    state.router.inCupboard = false;
    state.player.carryRouter = true;
    state.events.push({ type: 'PLAY_SOUND', sound: 'click' });
    setPlayerSpeech(state, 'लौ, राउटर मिल्यो!');
    setToast(state, 'राउटरलाई टेबलमा लगेर राख!');
    return true;
  }

  if (prompt.kind === 'router') {
    if (state.player.carryRouter) {
      state.player.carryRouter = false;
      const routerObj = findObj(state, 'router');
      if (routerObj) {
        state.router.x = routerObj.x + routerObj.w / 2;
        state.router.y = routerObj.y + routerObj.h / 2;
      }
      state.events.push({ type: 'PLAY_SOUND', sound: 'cableSnap' });
      setToast(state, 'राउटर फेरि सही ठाउँमा राखियो!');
      spawnSparkles(state, state.router.x, state.router.y - 12, '#38bdf8', 12);
      checkVictory(state);
      return true;
    }

    if (state.router.inCupboard) {
      setToast(state, 'पहिले दराजबाट राउटर निकाल!');
      return true;
    }

    const next = getNextBrokenLight(state);
    if (!next) {
      checkVictory(state);
      return true;
    }
    if (next === 'power') {
      setToast(state, 'पहिले भित्ताको पावर प्लग जोड!');
      state.events.push({ type: 'PLAY_SOUND', sound: 'typeError' });
      return true;
    }
    openMiniGameForLight(state, next);
    return true;
  }

  if (prompt.kind === 'tv') {
    state.tvOnTimer = 11;
    state.tvCooldown = 26;
    state.events.push({ type: 'PLAY_SOUND', sound: 'tvOn' });
    if (state.grandma.state !== 'SNACK_DELIVERY') {
      state.grandma.state = 'DISTRACTED_TV';
      state.grandma.stateTimer = 10.5;
      state.grandma.mischiefProgress = 0;
      state.grandma.mischiefTarget = null;
      setGrandmaSpeech(state, pickRandom(GRANDMA_LINES.tvDistracted), 3.6);
    }
    setToast(state, 'टिभीमा सासु-बुहारी नाटक लाग्यो!');
    return true;
  }

  if (prompt.kind === 'glasses') {
    state.glassesHideTimer = 9.5;
    state.glassesCooldown = 28;
    state.grandma.glassesHidden = true;
    state.events.push({ type: 'PLAY_SOUND', sound: 'glassesHide' });
    if (state.grandma.state === 'MISCHIEF' || state.grandma.state === 'PATROL') {
      state.grandma.state = 'CONFUSED_GLASSES';
      state.grandma.stateTimer = 9.5;
      state.grandma.mischiefProgress = 0;
      state.grandma.mischiefTarget = null;
      setGrandmaSpeech(state, pickRandom(GRANDMA_LINES.glassesConfused), 3.8);
    }
    setToast(state, 'हजुरआमाको चस्मा लुकाइयो!');
    return true;
  }

  return false;
}

function chooseMischiefTarget(state: EngineState): LightKey | 'cupboard' {
  const candidates: (LightKey | 'cupboard')[] = [];
  if (state.router.lights.power && !state.router.powerUnplugged) candidates.push('power');
  if (state.router.lights.cable && !state.router.cableChewed) candidates.push('cable');
  if (state.router.lights.signal && !state.router.signalStolen) {
    candidates.push('signal');
    if (!state.router.inCupboard && !state.player.carryRouter) candidates.push('cupboard');
  }
  if (state.router.lights.password) candidates.push('password');

  if (candidates.length === 0) {
    if (!state.router.inCupboard && !state.player.carryRouter && Math.random() < 0.45) {
      return 'cupboard';
    }
    return Math.random() < 0.5 ? 'power' : 'cable';
  }
  return pickRandom(candidates);
}

function applyMischief(state: EngineState, target: LightKey | 'cupboard') {
  state.screenShake = Math.max(state.screenShake, 8);
  state.events.push({ type: 'PLAY_SOUND', sound: 'unplug' });

  if (target === 'cupboard') {
    state.router.inCupboard = true;
    state.router.lights.signal = false;
    setGrandmaSpeech(state, 'दराजमा सुरक्षित राखिदिएँ!', 3.2);
    setToast(state, 'अरे! हजुरआमाले राउटर दराजमा राख्नुभयो!');
    return;
  }

  state.router.lights[target] = false;
  if (target === 'power') {
    state.router.powerUnplugged = true;
    setGrandmaSpeech(state, 'प्लग तान्दिएँ बाबु!', 3.0);
    setToast(state, 'हजुरआमाले पावर प्लग थुत्नुभयो!');
  } else if (target === 'cable') {
    setGrandmaSpeech(state, 'तार सफा गरिदिएँ!', 3.0);
    setToast(state, 'हजुरआमाले तार खुस्काउनुभयो!');
  } else if (target === 'signal') {
    setGrandmaSpeech(state, 'राउटर पुछेँ, चम्कियो!', 3.0);
    setToast(state, 'राउटरको एन्टेना बाङ्गियो!');
  } else {
    setGrandmaSpeech(state, 'रिसेट बटन थिचिएछ!', 3.0);
    setToast(state, 'पासवर्ड रिसेट भयो!');
  }
}

export function stepEngine(
  state: EngineState,
  dt: number,
  input: { dx: number; dy: number },
  overlayOpen: boolean
) {
  state.events = [];
  if (overlayOpen) return;

  state.elapsed += dt;
  state.timeRemaining = Math.max(0, state.timeRemaining - dt);
  if (state.timeRemaining <= 0) {
    triggerGameOver(state, 'TIME_UP');
    return;
  }

  // Cooldowns & timers
  if (state.toastTimer > 0) {
    state.toastTimer -= dt;
    if (state.toastTimer <= 0) state.toastNe = null;
  }
  if (state.screenShake > 0) {
    state.screenShake = Math.max(0, state.screenShake - dt * 22);
  }
  if (state.tvOnTimer > 0) state.tvOnTimer = Math.max(0, state.tvOnTimer - dt);
  if (state.tvCooldown > 0) state.tvCooldown = Math.max(0, state.tvCooldown - dt);
  if (state.glassesHideTimer > 0) {
    state.glassesHideTimer = Math.max(0, state.glassesHideTimer - dt);
    if (state.glassesHideTimer <= 0) state.grandma.glassesHidden = false;
  }
  if (state.glassesCooldown > 0) {
    state.glassesCooldown = Math.max(0, state.glassesCooldown - dt);
  }

  if (state.tapIndicator) {
    state.tapIndicator.life -= dt;
    if (state.tapIndicator.life <= 0) state.tapIndicator = null;
  }

  // Player movement
  const p = state.player;
  if (p.speechTimer > 0) {
    p.speechTimer -= dt;
    if (p.speechTimer <= 0) p.speechNe = null;
  }

  let moveX = input.dx;
  let moveY = input.dy;
  if (Math.hypot(moveX, moveY) > 0.05) {
    p.tapTarget = null;
    p.tapInteractId = null;
  } else if (p.tapTarget) {
    const dx = p.tapTarget.x - p.x;
    const dy = p.tapTarget.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d < 16) {
      const id = p.tapInteractId;
      p.tapTarget = null;
      p.tapInteractId = null;
      if (id) {
        state.activePrompt = computeActivePrompt(state);
        triggerInteract(state, id);
      }
    } else {
      moveX = dx / d;
      moveY = dy / d;
    }
  }

  // Speed scales down dramatically as fullness rises!
  const fullnessFactor = clamp(1 - (state.fullness / 100) * 0.64, 0.36, 1);
  const carryPenalty = p.carryRouter ? 0.88 : 1;
  const maxSpeed = 258 * fullnessFactor * carryPenalty;

  const mag = Math.hypot(moveX, moveY);
  if (mag > 0.05) {
    const nx = moveX / Math.max(1, mag);
    const ny = moveY / Math.max(1, mag);
    p.vx = nx * maxSpeed;
    p.vy = ny * maxSpeed;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.facing = Math.atan2(ny, nx);
    p.walkPhase += dt * (9.5 * fullnessFactor + 2.5);
    // Tiny gentle digestion while walking around actively
    state.fullness = Math.max(0, state.fullness - dt * 0.72);
  } else {
    p.vx = 0;
    p.vy = 0;
  }

  resolveCircleObjects(p, p.radius, state.level.objects);

  // Sleepy ZZZ particles when very full
  if (state.fullness >= 68 && Math.random() < dt * 1.8) {
    pushParticle(state, {
      x: p.x + 8,
      y: p.y - 26,
      vx: 10,
      vy: -26,
      life: 1.2,
      maxLife: 1.2,
      size: 13,
      color: '#fde68a',
      kind: 'zzz',
      text: 'Z',
    });
  }

  // Cooker steam in kitchen
  if (state.level.hasSteam) {
    state.cookerSteamInterval -= dt;
    if (state.cookerSteamInterval <= 0) {
      state.cookerSteamInterval = 13 + Math.random() * 5;
      state.cookerSteamTimer = 3.2;
      const cooker = findObj(state, 'cooker');
      if (cooker) {
        setToast(state, 'कुकरको सिट्ठी बज्यो! बाफ उड्यो!');
      }
    }
    if (state.cookerSteamTimer > 0) {
      state.cookerSteamTimer -= dt;
      const cooker = findObj(state, 'cooker');
      if (cooker && Math.random() < dt * 14) {
        pushParticle(state, {
          x: cooker.x + cooker.w * 0.6 + (Math.random() - 0.5) * 32,
          y: cooker.y + cooker.h * 0.5 + (Math.random() - 0.5) * 24,
          vx: 55 + Math.random() * 45,
          vy: -30 + (Math.random() - 0.5) * 35,
          life: 1.4,
          maxLife: 1.4,
          size: 28 + Math.random() * 26,
          color: '#f8fafc',
          kind: 'steam',
        });
      }
    }
  }

  // Update Grandma AI
  updateGrandma(state, dt);

  // Update Cat AI
  if (state.cat.active) {
    updateCat(state, dt);
  }

  // Update Neighbor AI
  if (state.neighbor.active) {
    updateNeighbor(state, dt);
  }

  // Update Friends AI (Roof level)
  if (state.friends.length > 0) {
    updateFriends(state, dt);
  }

  // Particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }

  // Emit subtle Wi-Fi pulse particles on lit lights
  if (!state.router.inCupboard && !state.player.carryRouter) {
    const litCount = Object.values(state.router.lights).filter(Boolean).length;
    if (litCount > 0 && Math.random() < dt * (0.7 + litCount * 0.35)) {
      pushParticle(state, {
        x: state.router.x,
        y: state.router.y - 18,
        vx: 0,
        vy: -14,
        life: 0.7,
        maxLife: 0.7,
        size: 10 + litCount * 4,
        color: litCount === 4 ? '#10b981' : '#f59e0b',
        kind: 'wifi',
      });
    }
  }

  // Update interactive prompt
  state.activePrompt = computeActivePrompt(state);
}

function moveTowards(
  entity: { x: number; y: number; facing: number; walkPhase: number },
  tx: number,
  ty: number,
  speed: number,
  dt: number,
  objects: RoomObject[],
  radius: number
): number {
  const dx = tx - entity.x;
  const dy = ty - entity.y;
  const d = Math.hypot(dx, dy);
  if (d > 4) {
    entity.x += (dx / d) * speed * dt;
    entity.y += (dy / d) * speed * dt;
    entity.facing = Math.atan2(dy, dx);
    entity.walkPhase += dt * 7.8;
    resolveCircleObjects(entity, radius, objects);
  }
  return d;
}

function updateGrandma(state: EngineState, dt: number) {
  const g = state.grandma;
  if (g.speechTimer > 0) {
    g.speechTimer -= dt;
    if (g.speechTimer <= 0) g.speechNe = null;
  }

  const speedMult = g.glassesHidden ? 0.56 : 1;
  const baseSpeed = state.level.grandmaSpeed * speedMult;

  g.snackCooldown = Math.max(0, g.snackCooldown - dt);
  g.mischiefCooldown = Math.max(0, g.mischiefCooldown - dt);

  switch (g.state) {
    case 'DISTRACTED_TV': {
      const sofa = findObj(state, 'sofa') ?? findObj(state, 'tv');
      if (sofa) {
        const tx = sofa.x + sofa.w * 0.5;
        const ty = Math.max(WALL_TOP + 40, sofa.y - 26);
        moveTowards(g, tx, ty, baseSpeed * 1.1, dt, state.level.objects, g.radius);
      }
      g.stateTimer -= dt;
      if (g.stateTimer <= 0) {
        g.state = 'PATROL';
        g.stateTimer = 3;
        setGrandmaSpeech(state, 'उफ्फ, विज्ञापन आयो!', 2.4);
      }
      break;
    }

    case 'CONFUSED_GLASSES': {
      g.stateTimer -= dt;
      if (Math.hypot(g.targetPos.x - g.x, g.targetPos.y - g.y) < 28) {
        g.targetPos = {
          x: WALL_LEFT + 120 + Math.random() * (WORLD_WIDTH - 240 - WALL_LEFT * 2),
          y: WALL_TOP + 90 + Math.random() * (WORLD_HEIGHT - 220 - WALL_TOP),
        };
      }
      moveTowards(g, g.targetPos.x, g.targetPos.y, baseSpeed * 0.72, dt, state.level.objects, g.radius);
      if (g.stateTimer <= 0) {
        g.glassesHidden = false;
        g.state = 'PATROL';
        setGrandmaSpeech(state, 'अहो! चस्मा भेटियो!', 2.6);
      }
      break;
    }

    case 'ANGRY': {
      g.stateTimer -= dt;
      if (g.stateTimer <= 0) {
        g.state = 'PATROL';
        g.mischiefCooldown = Math.min(g.mischiefCooldown, 4);
      }
      break;
    }

    case 'SNACK_DELIVERY': {
      g.hasTray = true;
      const d = moveTowards(
        g,
        state.player.x,
        state.player.y,
        baseSpeed * 1.08,
        dt,
        state.level.objects,
        g.radius
      );
      if (d < 64 && !state.pendingSnack) {
        const snack = pickRandom(SNACKS);
        state.pendingSnack = snack;
        state.pendingSnackFromFriend = null;
        setGrandmaSpeech(state, pickRandom(GRANDMA_LINES.snackOffer), 2.8);
        state.events.push({ type: 'PLAY_SOUND', sound: 'grandmaWarn' });
        state.events.push({ type: 'OPEN_SNACK', snack });
      }
      break;
    }

    case 'MISCHIEF': {
      const target = g.mischiefTarget ?? 'cable';
      let tx = state.router.x;
      let ty = state.router.y + 42;

      if (target === 'power') {
        const plug = findObj(state, 'plug');
        if (plug) {
          tx = plug.x + plug.w / 2;
          ty = plug.y + plug.h + 30;
        }
      } else if (target === 'cupboard') {
        const cup = findObj(state, 'cupboard');
        if (cup) {
          tx = cup.x + cup.w / 2;
          ty = cup.y + cup.h + 34;
        }
      } else {
        const r = findObj(state, 'router');
        if (r) {
          tx = r.x + r.w / 2;
          ty = r.y + r.h + 36;
        }
      }

      const d = moveTowards(g, tx, ty, baseSpeed * 1.12, dt, state.level.objects, g.radius);
      if (d < 36) {
        g.mischiefProgress += dt * 0.42;
        if (Math.random() < dt * 7) {
          pushParticle(state, {
            x: g.x + (Math.random() - 0.5) * 20,
            y: g.y - 16,
            vx: (Math.random() - 0.5) * 30,
            vy: -20 - Math.random() * 20,
            life: 0.45,
            maxLife: 0.45,
            size: 6,
            color: '#fde68a',
            kind: 'dust',
          });
        }
        if (g.mischiefProgress >= 1) {
          applyMischief(state, target);
          g.mischiefProgress = 0;
          g.mischiefTarget = null;
          g.state = 'PATROL';
          g.mischiefCooldown = state.level.mischiefIntervalSec;
        }
      }
      break;
    }

    case 'PATROL':
    default: {
      g.hasTray = false;
      if (g.snackCooldown <= 0 && !state.pendingSnack) {
        g.state = 'SNACK_DELIVERY';
        g.hasTray = true;
        setGrandmaSpeech(state, pickRandom(GRANDMA_LINES.snackOffer), 3.0);
        state.events.push({ type: 'PLAY_SOUND', sound: 'grandmaWarn' });
        break;
      }
      if (g.mischiefCooldown <= 0 && !state.router.inCupboard) {
        g.state = 'MISCHIEF';
        g.mischiefTarget = chooseMischiefTarget(state);
        g.mischiefProgress = 0;
        const line =
          g.mischiefTarget === 'cupboard'
            ? pickRandom(GRANDMA_LINES.mischiefCupboard)
            : g.mischiefTarget === 'power'
              ? pickRandom(GRANDMA_LINES.mischiefPower)
              : pickRandom(GRANDMA_LINES.mischiefRouter);
        setGrandmaSpeech(state, line, 3.0);
        state.events.push({ type: 'PLAY_SOUND', sound: 'grandmaWarn' });
        break;
      }

      const d = moveTowards(g, g.targetPos.x, g.targetPos.y, baseSpeed * 0.78, dt, state.level.objects, g.radius);
      g.stateTimer -= dt;
      if (d < 24 || g.stateTimer <= 0) {
        g.stateTimer = 3.5 + Math.random() * 2.5;
        g.targetPos = {
          x: WALL_LEFT + 110 + Math.random() * (WORLD_WIDTH - 260),
          y: WALL_TOP + 85 + Math.random() * (WORLD_HEIGHT - 210),
        };
        if (Math.random() < 0.45) {
          setGrandmaSpeech(state, pickRandom(GRANDMA_LINES.patrol), 2.5);
        }
      }
      break;
    }
  }
}

function updateCat(state: EngineState, dt: number) {
  const c = state.cat;
  const router = findObj(state, 'router');
  const rx = router ? router.x + router.w / 2 + 24 : state.router.x + 20;
  const ry = router ? router.y + router.h + 26 : state.router.y + 44;

  switch (c.state) {
    case 'IDLE':
      c.stateTimer -= dt;
      c.speechNe = null;
      if (c.stateTimer <= 0 && !state.router.inCupboard && state.router.lights.cable) {
        c.state = 'STALK';
        c.targetPos = { x: rx, y: ry };
        c.speechNe = pickRandom(GRANDMA_LINES.catLines);
      } else if (c.stateTimer <= 0) {
        c.stateTimer = 6;
      }
      break;
    case 'STALK': {
      const dx = c.targetPos.x - c.x;
      const dy = c.targetPos.y - c.y;
      const d = Math.hypot(dx, dy);
      if (d > 14) {
        c.x += (dx / d) * 105 * dt;
        c.y += (dy / d) * 105 * dt;
        c.walkPhase += dt * 11;
      } else {
        c.state = 'CHEWING';
        c.chewProgress = 0;
        c.speechNe = 'चपाउँछु!';
        state.events.push({ type: 'PLAY_SOUND', sound: 'catMeow' });
      }
      break;
    }
    case 'CHEWING': {
      c.chewProgress += dt * 0.28;
      if (c.chewProgress >= 1) {
        state.router.lights.cable = false;
        state.router.cableChewed = true;
        state.events.push({ type: 'PLAY_SOUND', sound: 'unplug' });
        setToast(state, 'बिरालोले तार चपायो! फेरि जोड!');
        c.state = 'FLEE';
        c.stateTimer = 3;
        c.chewProgress = 0;
      }
      break;
    }
    case 'FLEE': {
      const home = state.level.catSpawn ?? { x: 110, y: 465 };
      const dx = home.x - c.x;
      const dy = home.y - c.y;
      const d = Math.hypot(dx, dy);
      if (d > 12) {
        c.x += (dx / d) * 195 * dt;
        c.y += (dy / d) * 195 * dt;
        c.walkPhase += dt * 15;
      }
      c.stateTimer -= dt;
      if (c.stateTimer <= 0) {
        c.state = 'IDLE';
        c.stateTimer = 11 + Math.random() * 6;
      }
      break;
    }
  }
}

function updateNeighbor(state: EngineState, dt: number) {
  const n = state.neighbor;
  switch (n.state) {
    case 'HIDDEN':
      n.stateTimer -= dt;
      n.speechNe = null;
      if (n.stateTimer <= 0 && !state.router.inCupboard) {
        n.state = 'PEEKING';
        n.stateTimer = 2.4;
        n.speechNe = pickRandom(GRANDMA_LINES.neighborLines);
        state.events.push({ type: 'PLAY_SOUND', sound: 'grandmaWarn' });
      }
      break;
    case 'PEEKING':
      n.stateTimer -= dt;
      if (n.stateTimer <= 0) {
        n.state = 'STEALING';
        n.stealProgress = 0;
      }
      break;
    case 'STEALING':
      n.stealProgress += dt * 0.22;
      if (n.stealProgress >= 1) {
        state.router.lights.signal = false;
        state.router.signalStolen = true;
        state.events.push({ type: 'PLAY_SOUND', sound: 'unplug' });
        setToast(state, 'छिमेकीले सिग्नल चोर्‍यो! धपाऊ!');
        n.state = 'SCARED';
        n.stateTimer = 12;
        n.stealProgress = 0;
      }
      break;
    case 'SCARED':
      n.stateTimer -= dt;
      if (n.stateTimer <= 0) {
        n.state = 'HIDDEN';
        n.stateTimer = 10 + Math.random() * 5;
      }
      break;
  }
}

function updateFriends(state: EngineState, dt: number) {
  for (const f of state.friends) {
    f.walkPhase += dt * 2.2;
    if (f.speechTimer > 0) {
      f.speechTimer -= dt;
      if (f.speechTimer <= 0) f.speechNe = null;
    }
    f.offerCooldown -= dt;
    const d = dist(state.player.x, state.player.y, f.x, f.y);
    if (f.offerCooldown <= 0 && d < 92 && !state.pendingSnack) {
      const snack = pickRandom(SNACKS);
      state.pendingSnack = snack;
      state.pendingSnackFromFriend = f.nameNe;
      f.offerCooldown = 28;
      f.speechNe = pickRandom(GRANDMA_LINES.friendLines);
      f.speechTimer = 3.2;
      state.events.push({ type: 'PLAY_SOUND', sound: 'grandmaWarn' });
      state.events.push({ type: 'OPEN_SNACK', snack, fromFriend: f.nameNe });
    }
  }
}

export function buildHudSnapshot(state: EngineState): HudSnapshot {
  return {
    timeRemaining: state.timeRemaining,
    fullness: Math.round(state.fullness),
    anger: Math.round(state.anger),
    lights: { ...state.router.lights },
    routerInCupboard: state.router.inCupboard,
    powerUnplugged: state.router.powerUnplugged,
    cableChewed: state.router.cableChewed,
    signalStolen: state.router.signalStolen,
    grandmaState: state.grandma.state,
    tvOnTimer: state.tvOnTimer,
    tvCooldown: state.tvCooldown,
    glassesHideTimer: state.glassesHideTimer,
    glassesCooldown: state.glassesCooldown,
    activePrompt: state.activePrompt,
    toastNe: state.toastNe,
    snacksAccepted: state.snacksAccepted,
    snacksRefused: state.snacksRefused,
    mischiefsStopped: state.mischiefsStopped,
    carryRouter: state.player.carryRouter,
  };
}
