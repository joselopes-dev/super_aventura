import { BossConfig } from './Boss';
import { getStageMeta, TOTAL_STAGES } from './CampaignData';
import { CollectibleSpawn } from './Collectibles';
import { EnemySpawn } from './Enemy';
import { EnvironmentType } from './GameState';
import {
  BlockPlacement,
  FixedPlatformDef,
  GroundSegment,
  HazardBladeDef,
  MovingPlatformDef,
  PipeDef,
  RectZone,
} from './Platforms';

export type SceneryTextureKey =
  | 'prop_tree'
  | 'prop_pine_tree'
  | 'prop_palm_tree'
  | 'prop_cactus'
  | 'prop_coral'
  | 'prop_crystal'
  | 'prop_volcano_vent'
  | 'prop_dark_pillar'
  | 'prop_bush'
  | 'prop_flowers'
  | 'prop_cloud';

export interface SceneryProp {
  x: number;
  y: number;
  texture: SceneryTextureKey;
  scale?: number;
}

export interface LevelDefinition {
  index: number;
  worldNumber: number;
  stageLabel: string;
  stageName: string;
  environment: EnvironmentType;
  skyTopColor: string;
  skyBottomColor: string;
  worldWidth: number;
  overworldWidth: number;
  worldHeight: number;
  secretAreaMinX?: number;
  playerStart: { x: number; y: number };
  checkpoint: { x: number; y: number };
  goal: { x: number; y: number };
  secretGoal?: { x: number; y: number };
  boss?: BossConfig;
  groundSegments: GroundSegment[];
  fixedPlatforms: FixedPlatformDef[];
  movingPlatforms: MovingPlatformDef[];
  blocks: BlockPlacement[];
  pipes: PipeDef[];
  waterZones: RectZone[];
  lavaZones: RectZone[];
  hazardBlades: HazardBladeDef[];
  collectibles: CollectibleSpawn[];
  enemies: EnemySpawn[];
  scenery: SceneryProp[];
}

export const WORLD_HEIGHT = 576;
export const GROUND_TOP_Y = WORLD_HEIGHT - 64; // 512px

type WorldModuleLoader = () => Promise<{ WORLD_LEVELS: LevelDefinition[] }>;

const WORLD_LOADERS: Record<number, WorldModuleLoader> = {
  1: () => import('./levels/world1'),
  2: () => import('./levels/world2'),
  3: () => import('./levels/world3'),
  4: () => import('./levels/world4'),
  5: () => import('./levels/world5'),
  6: () => import('./levels/world6'),
  7: () => import('./levels/world7'),
  8: () => import('./levels/world8'),
};

export class LevelManager {
  private static activeWorldNumber: number | null = null;
  private static activeCache: LevelDefinition[] = [];

  public static getTotalLevels(): number {
    return TOTAL_STAGES;
  }

  public static async preloadWorld(worldNumber: number): Promise<LevelDefinition[]> {
    const clampedWorld = Math.max(1, Math.min(8, worldNumber));
    if (this.activeWorldNumber === clampedWorld && this.activeCache.length > 0) {
      return this.activeCache;
    }

    const loader = WORLD_LOADERS[clampedWorld] ?? WORLD_LOADERS[1];
    const mod = await loader();
    // Retain only the active world's level definitions in memory
    this.activeWorldNumber = clampedWorld;
    this.activeCache = mod.WORLD_LEVELS;
    return this.activeCache;
  }

  public static async loadLevel(index: number): Promise<LevelDefinition> {
    const clamped = Math.max(0, Math.min(TOTAL_STAGES - 1, index));
    const meta = getStageMeta(clamped);
    const list = await this.preloadWorld(meta.worldNumber);
    const found = list.find((l) => l.index === clamped);
    if (found) return found;
    return list[0];
  }

  public static getLevel(index: number): LevelDefinition | null {
    const clamped = Math.max(0, Math.min(TOTAL_STAGES - 1, index));
    return this.activeCache.find((l) => l.index === clamped) ?? null;
  }
}
