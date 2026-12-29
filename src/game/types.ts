export type GamePhase =
  | 'TITLE'
  | 'PLAYING'
  | 'PAUSED'
  | 'VICTORY'
  | 'GAME_OVER';

export type GameOverReason = 'TIME_UP' | 'ANGER_FULL' | 'FULLNESS_FULL';

export type LevelId = 'living' | 'kitchen' | 'garden' | 'roof';

export type LightKey = 'power' | 'cable' | 'signal' | 'password';

export type MiniGameType = 'cables' | 'signal' | 'password';

export type RoomObjectKind =
  | 'router'
  | 'plug'
  | 'cupboard'
  | 'tv'
  | 'glasses'
  | 'sofa'
  | 'table'
  | 'cooker'
  | 'plant'
  | 'watertank'
  | 'solar';

export interface Vec2 {
  x: number;
  y: number;
}

export interface RoomObject {
  id: string;
  kind: RoomObjectKind;
  labelNe: string;
  x: number;
  y: number;
  w: number;
  h: number;
  solid: boolean;
  interactive: boolean;
  interactRadius: number;
  hintNe?: string;
}

export interface LevelConfig {
  id: LevelId;
  order: number;
  nameNe: string;
  subtitleNe: string;
  timeLimitSec: number;
  snackIntervalSec: number;
  mischiefIntervalSec: number;
  grandmaSpeed: number;
  hasCat: boolean;
  hasNeighbor: boolean;
  hasFriends: boolean;
  hasSteam: boolean;
  passwordPool: string[];
  accentColor: string;
  floorPrimary: string;
  floorSecondary: string;
  wallColor: string;
  wallTrim: string;
  featuresNe: string[];
  objects: RoomObject[];
  playerStart: Vec2;
  grandmaStart: Vec2;
  routerHome: Vec2;
  catSpawn?: Vec2;
  neighborPos?: Vec2;
  friendSpawns?: Vec2[];
}

export interface SnackItem {
  id: string;
  nameNe: string;
  shortDescNe: string;
  fullnessDelta: number;
  angerRelief: number;
  angerOnRefuse: number;
  color: string;
  accent: string;
  kind: 'momo' | 'selroti' | 'chiya' | 'dalbhat' | 'chiura';
}

export interface RouterState {
  lights: Record<LightKey, boolean>;
  x: number;
  y: number;
  inCupboard: boolean;
  dustedTimer: number;
  powerUnplugged: boolean;
  cableChewed: boolean;
  signalStolen: boolean;
}

export type GrandmaState =
  | 'PATROL'
  | 'MISCHIEF'
  | 'SNACK_DELIVERY'
  | 'DISTRACTED_TV'
  | 'CONFUSED_GLASSES'
  | 'ANGRY';

export interface GrandmaEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  facing: number;
  state: GrandmaState;
  stateTimer: number;
  mischiefTarget: LightKey | 'cupboard' | null;
  mischiefProgress: number;
  targetPos: Vec2;
  walkPhase: number;
  speechNe: string | null;
  speechTimer: number;
  glassesHidden: boolean;
  snackCooldown: number;
  mischiefCooldown: number;
  hasTray: boolean;
}

export interface CatEntity {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  state: 'IDLE' | 'STALK' | 'CHEWING' | 'FLEE';
  stateTimer: number;
  chewProgress: number;
  targetPos: Vec2;
  walkPhase: number;
  speechNe: string | null;
}

export interface NeighborEntity {
  active: boolean;
  x: number;
  y: number;
  state: 'HIDDEN' | 'PEEKING' | 'STEALING' | 'SCARED';
  stateTimer: number;
  stealProgress: number;
  speechNe: string | null;
}

export interface FriendEntity {
  id: number;
  nameNe: string;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  sariColor: string;
  walkPhase: number;
  speechNe: string | null;
  speechTimer: number;
  offerCooldown: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'spark' | 'steam' | 'zzz' | 'heart' | 'anger' | 'dust' | 'wifi';
  text?: string;
}

export interface TapIndicator {
  x: number;
  y: number;
  life: number;
}

export interface InteractionPrompt {
  id: string;
  labelNe: string;
  actionNe: string;
  x: number;
  y: number;
  kind: 'router' | 'plug' | 'cupboard' | 'tv' | 'glasses' | 'grandma' | 'cat' | 'neighbor' | 'friend';
  urgent?: boolean;
}

export interface ActiveMiniGame {
  type: MiniGameType;
  lightKey: LightKey;
  passwordTarget?: string;
}

export interface EngineState {
  level: LevelConfig;
  timeRemaining: number;
  elapsed: number;
  fullness: number; // 0..100
  anger: number; // 0..100
  player: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    facing: number;
    walkPhase: number;
    tapTarget: Vec2 | null;
    tapInteractId: string | null;
    speechNe: string | null;
    speechTimer: number;
    carryRouter: boolean;
  };
  router: RouterState;
  grandma: GrandmaEntity;
  cat: CatEntity;
  neighbor: NeighborEntity;
  friends: FriendEntity[];
  tvOnTimer: number;
  tvCooldown: number;
  glassesHideTimer: number;
  glassesCooldown: number;
  cookerSteamTimer: number;
  cookerSteamInterval: number;
  pendingSnack: SnackItem | null;
  pendingSnackFromFriend: string | null;
  snacksAccepted: number;
  snacksRefused: number;
  mischiefsStopped: number;
  activePrompt: InteractionPrompt | null;
  particles: Particle[];
  tapIndicator: TapIndicator | null;
  screenShake: number;
  toastNe: string | null;
  toastTimer: number;
  events: EngineEvent[];
}

export type EngineEvent =
  | { type: 'OPEN_SNACK'; snack: SnackItem; fromFriend?: string }
  | { type: 'OPEN_MINIGAME'; miniGame: ActiveMiniGame }
  | { type: 'PLAY_SOUND'; sound: SoundName }
  | { type: 'VICTORY' }
  | { type: 'GAME_OVER'; reason: GameOverReason };

export type SoundName =
  | 'click'
  | 'fixLight'
  | 'cableSnap'
  | 'radarPing'
  | 'typeKey'
  | 'typeError'
  | 'grandmaWarn'
  | 'unplug'
  | 'snackAccept'
  | 'snackRefuse'
  | 'tvOn'
  | 'glassesHide'
  | 'catMeow'
  | 'neighborShoo'
  | 'victory'
  | 'gameOverTime'
  | 'gameOverAnger'
  | 'gameOverSleep';

export interface HudSnapshot {
  timeRemaining: number;
  fullness: number;
  anger: number;
  lights: Record<LightKey, boolean>;
  routerInCupboard: boolean;
  powerUnplugged: boolean;
  cableChewed: boolean;
  signalStolen: boolean;
  grandmaState: GrandmaState;
  tvOnTimer: number;
  tvCooldown: number;
  glassesHideTimer: number;
  glassesCooldown: number;
  activePrompt: InteractionPrompt | null;
  toastNe: string | null;
  snacksAccepted: number;
  snacksRefused: number;
  mischiefsStopped: number;
  carryRouter: boolean;
}

export interface LevelProgress {
  stars: number;
  bestTimeSec: number;
}

export interface PlayerStats {
  totalVictories: number;
  totalSnacksAccepted: number;
  totalSnacksRefused: number;
  totalMischiefsStopped: number;
}

export interface SaveData {
  unlocked: LevelId[];
  records: Partial<Record<LevelId, LevelProgress>>;
  muted: boolean;
  musicEnabled: boolean;
  achievements: string[];
  stats: PlayerStats;
}

export const WORLD_WIDTH = 960;
export const WORLD_HEIGHT = 560;
