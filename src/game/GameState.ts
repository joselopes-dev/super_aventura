import {
  BossKey,
  getStageMeta,
  getWorldMeta,
  TOTAL_STAGES,
  TOTAL_WORLDS,
  WorldTheme,
} from './CampaignData';

export type GameScreenState =
  | 'TITLE_MENU'
  | 'WORLD_MAP'
  | 'PLAYING'
  | 'PAUSED'
  | 'LEVEL_COMPLETE'
  | 'GAME_OVER';

export type GraphicsQuality = 'high' | 'medium' | 'low';
export type TouchControlsMode = 'auto' | 'always' | 'off';
export type PlayerPowerForm = 'small' | 'big' | 'fire' | 'ice' | 'speed';
export type EnvironmentType =
  | 'grass'
  | 'forest'
  | 'underground'
  | 'water'
  | 'ice'
  | 'desert'
  | 'lava'
  | 'castle';
export type SpecialKeyBinding = 'KeyF' | 'KeyX' | 'KeyC' | 'KeyJ';

export interface SavedProgress {
  saveVersion: 2;
  highScore: number;
  bestTimeRemaining: number | null;
  totalCoinsCollected: number;
  unlockedLevel: number;
  lastStageIndex: number;
  completedLevels: number[];
  unlockedWorlds: number[];
  stageStars: Record<number, number>;
  stageBestScores: Record<number, number>;
  stageBestTimes: Record<number, number>;
  stageMedals: Record<number, string[]>;
  secretPathsFound: number[];
  bossesDefeated: BossKey[];
  achievements: string[];
  campaignCompleted: boolean;
  doubleJumpEnabled: boolean;
  muted: boolean;
  musicMuted: boolean;
  vibrationEnabled: boolean;
  graphicsQuality: GraphicsQuality;
  touchControlsMode: TouchControlsMode;
  specialKey: SpecialKeyBinding;
}

export interface VirtualInputState {
  left: boolean;
  right: boolean;
  down: boolean;
  run: boolean;
  jump: boolean;
  jumpJustPressed: boolean;
  special: boolean;
  specialJustPressed: boolean;
}

export interface BossHudInfo {
  name: string;
  hp: number;
  maxHp: number;
  active: boolean;
  phase?: number;
  totalPhases?: number;
}

export interface GameSnapshot {
  screen: GameScreenState;
  currentLevelIndex: number;
  worldNumber: number;
  worldName: string;
  worldTheme: WorldTheme;
  stageLabel: string;
  stageName: string;
  environment: EnvironmentType;
  lives: number;
  maxLives: number;
  coins: number;
  score: number;
  timeRemaining: number;
  timeBonus: number;
  enemiesDefeated: number;
  comboCount: number;
  playerForm: PlayerPowerForm;
  starActive: boolean;
  starTimeLeftMs: number;
  oxygen: number;
  inWater: boolean;
  canEnterPipe: boolean;
  boss: BossHudInfo | null;
  isNewRecord: boolean;
  doubleJumpEnabled: boolean;
  muted: boolean;
  musicMuted: boolean;
  vibrationEnabled: boolean;
  graphicsQuality: GraphicsQuality;
  touchControlsMode: TouchControlsMode;
  specialKey: SpecialKeyBinding;
  hasNextLevel: boolean;
  earnedStarsThisRun: number;
  earnedMedalsThisRun: string[];
  newlyUnlockedAchievements: string[];
  usedSecretExit: boolean;
  isCampaignFinale: boolean;
  saved: SavedProgress;
}

export interface GameActions {
  startGame: (levelIndex?: number, keepProgress?: boolean) => void;
  openWorldMap: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  restartLevel: () => void;
  nextLevel: () => void;
  goToTitle: () => void;
  toggleMute: () => void;
  toggleMusicMute: () => void;
  toggleDoubleJump: () => void;
  toggleVibration: () => void;
  setGraphicsQuality: (quality: GraphicsQuality) => void;
  setTouchControlsMode: (mode: TouchControlsMode) => void;
  setSpecialKey: (key: SpecialKeyBinding) => void;
}

const STORAGE_KEY = 'super_aventura_save_v1';

function buildDefaultSave(): SavedProgress {
  return {
    saveVersion: 2,
    highScore: 0,
    bestTimeRemaining: null,
    totalCoinsCollected: 0,
    unlockedLevel: 0,
    lastStageIndex: 0,
    completedLevels: [],
    unlockedWorlds: [1],
    stageStars: {},
    stageBestScores: {},
    stageBestTimes: {},
    stageMedals: {},
    secretPathsFound: [],
    bossesDefeated: [],
    achievements: [],
    campaignCompleted: false,
    doubleJumpEnabled: false,
    muted: false,
    musicMuted: false,
    vibrationEnabled: true,
    graphicsQuality: 'high',
    touchControlsMode: 'auto',
    specialKey: 'KeyF',
  };
}

function sanitizeNumberMap(raw: unknown): Record<number, number> {
  const out: Record<number, number> = {};
  if (!raw || typeof raw !== 'object') return out;
  Object.entries(raw as Record<string, unknown>).forEach(([k, v]) => {
    const idx = Number(k);
    if (Number.isInteger(idx) && idx >= 0 && idx < TOTAL_STAGES && typeof v === 'number') {
      out[idx] = v;
    }
  });
  return out;
}

function sanitizeMedalsMap(raw: unknown): Record<number, string[]> {
  const out: Record<number, string[]> = {};
  if (!raw || typeof raw !== 'object') return out;
  Object.entries(raw as Record<string, unknown>).forEach(([k, v]) => {
    const idx = Number(k);
    if (Number.isInteger(idx) && idx >= 0 && idx < TOTAL_STAGES && Array.isArray(v)) {
      out[idx] = v.filter((item): item is string => typeof item === 'string');
    }
  });
  return out;
}

type Listener = (snapshot: GameSnapshot) => void;

class GameStateStore {
  private saved: SavedProgress;
  private screen: GameScreenState = 'TITLE_MENU';
  private currentLevelIndex = 0;
  private worldNumber = 1;
  private worldName = 'Reino Verde';
  private worldTheme: WorldTheme = 'grass';
  private stageLabel = '1-1';
  private stageName = 'Pradaria do Amanhecer';
  private environment: EnvironmentType = 'grass';
  private lives = 3;
  private readonly maxLives = 5;
  private coins = 0;
  private score = 0;
  private timeRemaining = 300;
  private timeBonus = 0;
  private enemiesDefeated = 0;
  private comboCount = 0;
  private playerForm: PlayerPowerForm = 'small';
  private starActive = false;
  private starTimeLeftMs = 0;
  private oxygen = 100;
  private inWater = false;
  private canEnterPipe = false;
  private boss: BossHudInfo | null = null;
  private isNewRecord = false;
  private hasNextLevel = true;

  private damageTakenThisStage = 0;
  private secretFoundThisStage = false;
  private bossDefeatedThisStage = false;
  private earnedStarsThisRun = 1;
  private earnedMedalsThisRun: string[] = [];
  private newlyUnlockedAchievements: string[] = [];
  private usedSecretExit = false;
  private isCampaignFinale = false;

  private listeners = new Set<Listener>();
  private sceneHandlers: Partial<GameActions> = {};

  public readonly virtualInput: VirtualInputState = {
    left: false,
    right: false,
    down: false,
    run: false,
    jump: false,
    jumpJustPressed: false,
    special: false,
    specialJustPressed: false,
  };

  constructor() {
    this.saved = this.loadFromStorage();
  }

  private loadFromStorage(): SavedProgress {
    const defaults = buildDefaultSave();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw) as Partial<SavedProgress> & Record<string, unknown>;

      const completedLevels = Array.isArray(parsed.completedLevels)
        ? Array.from(
            new Set(
              parsed.completedLevels.filter(
                (n): n is number =>
                  typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < TOTAL_STAGES
              )
            )
          )
        : [];

      const unlockedLevelRaw =
        typeof parsed.unlockedLevel === 'number' ? parsed.unlockedLevel : 0;
      const unlockedLevel = Math.max(0, Math.min(TOTAL_STAGES - 1, unlockedLevelRaw));

      const lastStageRaw =
        typeof parsed.lastStageIndex === 'number' ? parsed.lastStageIndex : 0;
      const lastStageIndex = Math.max(0, Math.min(TOTAL_STAGES - 1, lastStageRaw));

      const unlockedWorldsSet = new Set<number>([1]);
      if (Array.isArray(parsed.unlockedWorlds)) {
        parsed.unlockedWorlds.forEach((w) => {
          if (typeof w === 'number' && w >= 1 && w <= TOTAL_WORLDS) {
            unlockedWorldsSet.add(w);
          }
        });
      }
      // Guarantee world unlock consistency from v1/v2 unlockedLevel
      const maxWorldFromLevel = Math.floor(unlockedLevel / 4) + 1;
      for (let w = 1; w <= maxWorldFromLevel; w++) {
        unlockedWorldsSet.add(w);
      }

      const stageStars = sanitizeNumberMap(parsed.stageStars);
      completedLevels.forEach((idx) => {
        if (!stageStars[idx] || stageStars[idx] < 1) {
          stageStars[idx] = 1;
        }
      });

      const bossesDefeated = Array.isArray(parsed.bossesDefeated)
        ? (parsed.bossesDefeated.filter((b): b is BossKey => typeof b === 'string') as BossKey[])
        : [];
      const achievements = Array.isArray(parsed.achievements)
        ? parsed.achievements.filter((a): a is string => typeof a === 'string')
        : [];

      // v1 -> v2 automatic reward preservation
      if (parsed.saveVersion !== 2) {
        if (completedLevels.length > 0 && !achievements.includes('first_step')) {
          achievements.push('first_step');
        }
        if (completedLevels.includes(3)) {
          if (!bossesDefeated.includes('boss_w1_magma')) {
            bossesDefeated.push('boss_w1_magma');
          }
          if (!achievements.includes('world_1_clear')) {
            achievements.push('world_1_clear');
          }
        }
      }

      const upgraded: SavedProgress = {
        saveVersion: 2,
        highScore: typeof parsed.highScore === 'number' ? parsed.highScore : 0,
        bestTimeRemaining:
          typeof parsed.bestTimeRemaining === 'number' ? parsed.bestTimeRemaining : null,
        totalCoinsCollected:
          typeof parsed.totalCoinsCollected === 'number' ? parsed.totalCoinsCollected : 0,
        unlockedLevel,
        lastStageIndex,
        completedLevels,
        unlockedWorlds: Array.from(unlockedWorldsSet).sort((a, b) => a - b),
        stageStars,
        stageBestScores: sanitizeNumberMap(parsed.stageBestScores),
        stageBestTimes: sanitizeNumberMap(parsed.stageBestTimes),
        stageMedals: sanitizeMedalsMap(parsed.stageMedals),
        secretPathsFound: Array.isArray(parsed.secretPathsFound)
          ? parsed.secretPathsFound.filter((n): n is number => typeof n === 'number')
          : [],
        bossesDefeated,
        achievements,
        campaignCompleted:
          typeof parsed.campaignCompleted === 'boolean'
            ? parsed.campaignCompleted
            : completedLevels.includes(TOTAL_STAGES - 1),
        doubleJumpEnabled:
          typeof parsed.doubleJumpEnabled === 'boolean' ? parsed.doubleJumpEnabled : false,
        muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
        musicMuted: typeof parsed.musicMuted === 'boolean' ? parsed.musicMuted : false,
        vibrationEnabled:
          typeof parsed.vibrationEnabled === 'boolean' ? parsed.vibrationEnabled : true,
        graphicsQuality:
          parsed.graphicsQuality === 'high' ||
          parsed.graphicsQuality === 'medium' ||
          parsed.graphicsQuality === 'low'
            ? parsed.graphicsQuality
            : 'high',
        touchControlsMode:
          parsed.touchControlsMode === 'auto' ||
          parsed.touchControlsMode === 'always' ||
          parsed.touchControlsMode === 'off'
            ? parsed.touchControlsMode
            : 'auto',
        specialKey:
          parsed.specialKey === 'KeyF' ||
          parsed.specialKey === 'KeyX' ||
          parsed.specialKey === 'KeyC' ||
          parsed.specialKey === 'KeyJ'
            ? parsed.specialKey
            : 'KeyF',
      };

      if (parsed.saveVersion !== 2) {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(upgraded));
        } catch {
          // Ignore storage quota errors
        }
      }

      return upgraded;
    } catch {
      return defaults;
    }
  }

  private persist(): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.saved));
    } catch {
      // Ignore storage quota errors
    }
  }

  public getSnapshot(): GameSnapshot {
    return {
      screen: this.screen,
      currentLevelIndex: this.currentLevelIndex,
      worldNumber: this.worldNumber,
      worldName: this.worldName,
      worldTheme: this.worldTheme,
      stageLabel: this.stageLabel,
      stageName: this.stageName,
      environment: this.environment,
      lives: this.lives,
      maxLives: this.maxLives,
      coins: this.coins,
      score: this.score,
      timeRemaining: this.timeRemaining,
      timeBonus: this.timeBonus,
      enemiesDefeated: this.enemiesDefeated,
      comboCount: this.comboCount,
      playerForm: this.playerForm,
      starActive: this.starActive,
      starTimeLeftMs: this.starTimeLeftMs,
      oxygen: this.oxygen,
      inWater: this.inWater,
      canEnterPipe: this.canEnterPipe,
      boss: this.boss ? { ...this.boss } : null,
      isNewRecord: this.isNewRecord,
      doubleJumpEnabled: this.saved.doubleJumpEnabled,
      muted: this.saved.muted,
      musicMuted: this.saved.musicMuted,
      vibrationEnabled: this.saved.vibrationEnabled,
      graphicsQuality: this.saved.graphicsQuality,
      touchControlsMode: this.saved.touchControlsMode,
      specialKey: this.saved.specialKey,
      hasNextLevel: this.hasNextLevel,
      earnedStarsThisRun: this.earnedStarsThisRun,
      earnedMedalsThisRun: [...this.earnedMedalsThisRun],
      newlyUnlockedAchievements: [...this.newlyUnlockedAchievements],
      usedSecretExit: this.usedSecretExit,
      isCampaignFinale: this.isCampaignFinale,
      saved: {
        ...this.saved,
        completedLevels: [...this.saved.completedLevels],
        unlockedWorlds: [...this.saved.unlockedWorlds],
        stageStars: { ...this.saved.stageStars },
        stageBestScores: { ...this.saved.stageBestScores },
        stageBestTimes: { ...this.saved.stageBestTimes },
        stageMedals: { ...this.saved.stageMedals },
        secretPathsFound: [...this.saved.secretPathsFound],
        bossesDefeated: [...this.saved.bossesDefeated],
        achievements: [...this.saved.achievements],
      },
    };
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((l) => l(snap));
  }

  public registerSceneHandlers(handlers: Partial<GameActions>): void {
    this.sceneHandlers = { ...this.sceneHandlers, ...handlers };
  }

  public resetRun(
    levelIndex: number,
    stageLabel: string,
    stageName: string,
    environment: EnvironmentType,
    totalLevels: number,
    keepProgress = false,
    updateLastStage = true
  ): void {
    const stageMeta = getStageMeta(levelIndex);
    const worldMeta = getWorldMeta(stageMeta.worldNumber);

    this.currentLevelIndex = levelIndex;
    this.worldNumber = stageMeta.worldNumber;
    this.worldName = worldMeta.name;
    this.worldTheme = stageMeta.worldTheme;
    this.stageLabel = stageLabel;
    this.stageName = stageName;
    this.environment = environment;
    this.hasNextLevel = levelIndex + 1 < totalLevels;
    if (updateLastStage) {
      this.saved.lastStageIndex = levelIndex;
    }

    if (!keepProgress) {
      this.lives = 3;
      this.coins = 0;
      this.score = 0;
      this.playerForm = 'small';
    }
    this.timeRemaining = 300;
    this.timeBonus = 0;
    this.enemiesDefeated = 0;
    this.comboCount = 0;
    this.starActive = false;
    this.starTimeLeftMs = 0;
    this.oxygen = 100;
    this.inWater = environment === 'water';
    this.canEnterPipe = false;
    this.boss = null;
    this.isNewRecord = false;
    this.damageTakenThisStage = 0;
    this.secretFoundThisStage = false;
    this.bossDefeatedThisStage = false;
    this.earnedStarsThisRun = 1;
    this.earnedMedalsThisRun = [];
    this.newlyUnlockedAchievements = [];
    this.usedSecretExit = false;
    this.isCampaignFinale = false;
    this.clearVirtualInput();
    if (updateLastStage) {
      this.persist();
    }
    this.emit();
  }

  public setScreen(screen: GameScreenState): void {
    this.screen = screen;
    if (screen !== 'PLAYING') {
      this.clearVirtualInput();
    }
    this.emit();
  }

  public setEnvironment(env: EnvironmentType): void {
    if (this.environment !== env) {
      this.environment = env;
      this.emit();
    }
  }

  public setPlayerForm(form: PlayerPowerForm): void {
    if (this.playerForm !== form) {
      this.playerForm = form;
      this.emit();
    }
  }

  public recordDamageTaken(): void {
    this.damageTakenThisStage += 1;
  }

  public markSecretDiscovered(stageIndex = this.currentLevelIndex): void {
    this.secretFoundThisStage = true;
    if (!this.saved.secretPathsFound.includes(stageIndex)) {
      this.saved.secretPathsFound.push(stageIndex);
    }
    if (!this.saved.achievements.includes('secret_finder')) {
      this.saved.achievements.push('secret_finder');
    }
    this.persist();
    this.emit();
  }

  public markBossDefeated(bossKey: BossKey): void {
    this.bossDefeatedThisStage = true;
    if (!this.saved.bossesDefeated.includes(bossKey)) {
      this.saved.bossesDefeated.push(bossKey);
    }
    this.persist();
    this.emit();
  }

  public setStarStatus(active: boolean, timeLeftMs = 0): void {
    if (this.starActive !== active || Math.abs(this.starTimeLeftMs - timeLeftMs) > 200) {
      this.starActive = active;
      this.starTimeLeftMs = Math.max(0, timeLeftMs);
      this.emit();
    }
  }

  public setWaterStatus(inWater: boolean, oxygen: number): void {
    const rounded = Math.round(oxygen);
    if (this.inWater !== inWater || this.oxygen !== rounded) {
      this.inWater = inWater;
      this.oxygen = Math.max(0, Math.min(100, rounded));
      this.emit();
    }
  }

  public setCanEnterPipe(canEnter: boolean): void {
    if (this.canEnterPipe !== canEnter) {
      this.canEnterPipe = canEnter;
      this.emit();
    }
  }

  public setBossHud(boss: BossHudInfo | null): void {
    this.boss = boss ? { ...boss } : null;
    this.emit();
  }

  public addScore(points: number): void {
    this.score += points;
    if (this.score > this.saved.highScore) {
      this.saved.highScore = this.score;
      this.isNewRecord = true;
      this.persist();
    }
    this.emit();
  }

  public addCoin(amount = 1, bonusPoints?: number): void {
    this.coins += amount;
    this.saved.totalCoinsCollected += amount;
    if (this.coins >= 100 && Math.floor((this.coins - amount) / 100) < Math.floor(this.coins / 100)) {
      this.addLife(1);
    }
    this.addScore(bonusPoints ?? 100 * amount);
  }

  public addEnemyDefeated(comboStep?: number): number {
    this.enemiesDefeated += 1;
    const step = comboStep ?? 1;
    this.comboCount = step;
    const bonusTable = [200, 400, 800, 1600, 2000];
    const pts = bonusTable[Math.min(step - 1, bonusTable.length - 1)];
    if (step >= 5) {
      this.addLife(1);
    }
    this.addScore(pts);
    return pts;
  }

  public resetCombo(): void {
    if (this.comboCount !== 0) {
      this.comboCount = 0;
      this.emit();
    }
  }

  public addLife(amount = 1): void {
    this.lives = Math.min(this.maxLives, this.lives + amount);
    this.emit();
  }

  public loseLife(): number {
    this.lives = Math.max(0, this.lives - 1);
    this.damageTakenThisStage += 1;
    this.emit();
    return this.lives;
  }

  public setTimeRemaining(seconds: number): void {
    const clamped = Math.max(0, Math.floor(seconds));
    if (clamped !== this.timeRemaining) {
      this.timeRemaining = clamped;
      this.emit();
    }
  }

  public addTimeBonusSeconds(seconds: number): void {
    this.timeRemaining += seconds;
    this.emit();
  }

  private unlockAchievement(id: string, unlockedNow: string[]): void {
    if (!this.saved.achievements.includes(id)) {
      this.saved.achievements.push(id);
      unlockedNow.push(id);
    }
  }

  public completeLevel(totalLevels: number, secretExitUsed = false): void {
    const meta = getStageMeta(this.currentLevelIndex);
    this.usedSecretExit = secretExitUsed;
    this.timeBonus = this.timeRemaining * 10;
    const secretBonus = secretExitUsed ? 1500 : 0;
    this.score += this.timeBonus + 1000 + secretBonus;

    if (this.score > this.saved.highScore) {
      this.saved.highScore = this.score;
      this.isNewRecord = true;
    }
    if (
      this.saved.bestTimeRemaining === null ||
      this.timeRemaining > this.saved.bestTimeRemaining
    ) {
      this.saved.bestTimeRemaining = this.timeRemaining;
    }

    // Calculate stars (1..3)
    let stars = 1;
    if (this.timeRemaining >= meta.parTimeSeconds || this.coins >= 8) {
      stars += 1;
    }
    if (this.damageTakenThisStage === 0 || secretExitUsed || this.secretFoundThisStage) {
      stars += 1;
    }
    stars = Math.min(3, stars);
    this.earnedStarsThisRun = stars;

    const prevStars = this.saved.stageStars[this.currentLevelIndex] ?? 0;
    this.saved.stageStars[this.currentLevelIndex] = Math.max(prevStars, stars);

    const prevBestScore = this.saved.stageBestScores[this.currentLevelIndex] ?? 0;
    this.saved.stageBestScores[this.currentLevelIndex] = Math.max(prevBestScore, this.score);

    const prevBestTime = this.saved.stageBestTimes[this.currentLevelIndex] ?? 0;
    this.saved.stageBestTimes[this.currentLevelIndex] = Math.max(prevBestTime, this.timeRemaining);

    // Medals
    const medals: string[] = [];
    if (this.damageTakenThisStage === 0) medals.push('no_damage');
    if (this.timeRemaining >= meta.parTimeSeconds + 25) medals.push('speedrun');
    if (secretExitUsed || this.secretFoundThisStage) medals.push('secret_finder');
    if (this.bossDefeatedThisStage) medals.push('boss_slayer');
    this.earnedMedalsThisRun = medals;

    const existingMedals = new Set(this.saved.stageMedals[this.currentLevelIndex] ?? []);
    medals.forEach((m) => existingMedals.add(m));
    this.saved.stageMedals[this.currentLevelIndex] = Array.from(existingMedals);

    if (secretExitUsed || this.secretFoundThisStage) {
      if (!this.saved.secretPathsFound.includes(this.currentLevelIndex)) {
        this.saved.secretPathsFound.push(this.currentLevelIndex);
      }
    }

    if (!this.saved.completedLevels.includes(this.currentLevelIndex)) {
      this.saved.completedLevels.push(this.currentLevelIndex);
    }

    // Unlock next stage & world progression
    if (this.currentLevelIndex + 1 < totalLevels) {
      this.saved.unlockedLevel = Math.max(
        this.saved.unlockedLevel,
        this.currentLevelIndex + 1
      );
      this.saved.lastStageIndex = this.currentLevelIndex + 1;

      const nextMeta = getStageMeta(this.currentLevelIndex + 1);
      if (!this.saved.unlockedWorlds.includes(nextMeta.worldNumber)) {
        this.saved.unlockedWorlds.push(nextMeta.worldNumber);
      }
    }

    // Secret exit shortcut: also unlocks bonus access or next world boss skip highlight
    if (secretExitUsed && this.worldNumber < TOTAL_WORLDS) {
      const nextWorldFirstStage = this.worldNumber * 4;
      this.saved.unlockedLevel = Math.max(this.saved.unlockedLevel, nextWorldFirstStage);
      if (!this.saved.unlockedWorlds.includes(this.worldNumber + 1)) {
        this.saved.unlockedWorlds.push(this.worldNumber + 1);
      }
    }
    this.saved.unlockedWorlds.sort((a, b) => a - b);

    // Achievements evaluation
    const unlockedNow: string[] = [];
    this.unlockAchievement('first_step', unlockedNow);
    if (secretExitUsed || this.secretFoundThisStage) {
      this.unlockAchievement('secret_finder', unlockedNow);
    }
    if (this.damageTakenThisStage === 0) {
      this.unlockAchievement('perfect_stage', unlockedNow);
    }

    if (meta.isBossStage && this.worldNumber >= 1 && this.worldNumber <= 7) {
      this.unlockAchievement(`world_${this.worldNumber}_clear`, unlockedNow);
    }

    if (this.currentLevelIndex === TOTAL_STAGES - 1) {
      this.saved.campaignCompleted = true;
      this.isCampaignFinale = true;
      this.unlockAchievement('campaign_champion', unlockedNow);
    } else {
      this.isCampaignFinale = false;
    }

    const totalStars = Object.values(this.saved.stageStars).reduce((acc, s) => acc + s, 0);
    if (totalStars >= 24) {
      this.unlockAchievement('star_collector', unlockedNow);
    }

    this.newlyUnlockedAchievements = unlockedNow;
    this.hasNextLevel = this.currentLevelIndex + 1 < totalLevels;
    this.persist();
    this.screen = 'LEVEL_COMPLETE';
    this.clearVirtualInput();
    this.emit();
  }

  public triggerGameOver(): void {
    this.persist();
    this.screen = 'GAME_OVER';
    this.clearVirtualInput();
    this.emit();
  }

  public clearVirtualInput(): void {
    this.virtualInput.left = false;
    this.virtualInput.right = false;
    this.virtualInput.down = false;
    this.virtualInput.run = false;
    this.virtualInput.jump = false;
    this.virtualInput.jumpJustPressed = false;
    this.virtualInput.special = false;
    this.virtualInput.specialJustPressed = false;
  }

  public setVirtualButton(
    key: 'left' | 'right' | 'down' | 'run' | 'jump' | 'special',
    pressed: boolean
  ): void {
    if (key === 'jump' && pressed && !this.virtualInput.jump) {
      this.virtualInput.jumpJustPressed = true;
    }
    if (key === 'special' && pressed && !this.virtualInput.special) {
      this.virtualInput.specialJustPressed = true;
    }
    this.virtualInput[key] = pressed;
  }

  public consumeVirtualJumpJustPressed(): boolean {
    const val = this.virtualInput.jumpJustPressed;
    this.virtualInput.jumpJustPressed = false;
    return val;
  }

  public consumeVirtualSpecialJustPressed(): boolean {
    const val = this.virtualInput.specialJustPressed;
    this.virtualInput.specialJustPressed = false;
    return val;
  }

  public startGame = (levelIndex = 0, keepProgress = false): void => {
    this.sceneHandlers.startGame?.(levelIndex, keepProgress);
  };

  public openWorldMap = (): void => {
    this.sceneHandlers.openWorldMap?.();
    this.setScreen('WORLD_MAP');
  };

  public pauseGame = (): void => {
    this.sceneHandlers.pauseGame?.();
  };

  public resumeGame = (): void => {
    this.sceneHandlers.resumeGame?.();
  };

  public restartLevel = (): void => {
    this.sceneHandlers.restartLevel?.();
  };

  public nextLevel = (): void => {
    this.sceneHandlers.nextLevel?.();
  };

  public goToTitle = (): void => {
    this.sceneHandlers.goToTitle?.();
  };

  public toggleMute = (): void => {
    this.saved.muted = !this.saved.muted;
    this.persist();
    this.sceneHandlers.toggleMute?.();
    this.emit();
  };

  public toggleMusicMute = (): void => {
    this.saved.musicMuted = !this.saved.musicMuted;
    this.persist();
    this.sceneHandlers.toggleMusicMute?.();
    this.emit();
  };

  public toggleDoubleJump = (): void => {
    this.saved.doubleJumpEnabled = !this.saved.doubleJumpEnabled;
    this.persist();
    this.sceneHandlers.toggleDoubleJump?.();
    this.emit();
  };

  public toggleVibration = (): void => {
    this.saved.vibrationEnabled = !this.saved.vibrationEnabled;
    this.persist();
    this.emit();
  };

  public setGraphicsQuality = (quality: GraphicsQuality): void => {
    this.saved.graphicsQuality = quality;
    this.persist();
    this.sceneHandlers.setGraphicsQuality?.(quality);
    this.emit();
  };

  public setTouchControlsMode = (mode: TouchControlsMode): void => {
    this.saved.touchControlsMode = mode;
    this.persist();
    this.emit();
  };

  public setSpecialKey = (key: SpecialKeyBinding): void => {
    this.saved.specialKey = key;
    this.persist();
    this.sceneHandlers.setSpecialKey?.(key);
    this.emit();
  };
}

export const gameState = new GameStateStore();
