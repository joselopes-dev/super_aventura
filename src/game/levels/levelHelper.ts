import { BossConfig } from '../Boss';
import { getStageMeta, getWorldMeta } from '../CampaignData';
import { CollectibleKind, CollectibleSpawn } from '../Collectibles';
import { EnemyKind, EnemySpawn } from '../Enemy';
import { EnvironmentType } from '../GameState';
import { GROUND_TOP_Y, LevelDefinition, SceneryProp, SceneryTextureKey, WORLD_HEIGHT } from '../LevelManager';
import {
  BlockPlacement,
  FixedPlatformDef,
  GroundSegment,
  GroundSurfaceType,
  HazardBladeDef,
  MovingPlatformDef,
  PipeDef,
  RectZone,
} from '../Platforms';

export interface StageBlueprint {
  index: number;
  skyTopColor?: string;
  skyBottomColor?: string;
  overworldWidth?: number;
  worldWidth?: number;
  secretAreaMinX?: number;
  surface: GroundSurfaceType;
  checkpointX?: number;
  goalX?: number;
  secretGoal?: { x: number; y: number };
  boss?: BossConfig;
  groundSegments: GroundSegment[];
  fixedPlatforms?: FixedPlatformDef[];
  movingPlatforms?: MovingPlatformDef[];
  blocks?: BlockPlacement[];
  pipes?: PipeDef[];
  waterZones?: RectZone[];
  lavaZones?: RectZone[];
  hazardBlades?: HazardBladeDef[];
  collectibles?: CollectibleSpawn[];
  enemies?: EnemySpawn[];
  scenery?: SceneryProp[];
  includeClouds?: boolean;
  groundProp?: SceneryTextureKey;
}

export function createClouds(overworldWidth: number): SceneryProp[] {
  const clouds: SceneryProp[] = [];
  for (let x = 160; x < overworldWidth - 150; x += 520) {
    clouds.push({
      x,
      y: x % 1040 === 160 ? 88 : 124,
      texture: 'prop_cloud',
      scale: x % 1040 === 160 ? 1.15 : 0.95,
    });
  }
  return clouds;
}

export function createGroundProps(
  segments: GroundSegment[],
  overworldWidth: number,
  texture: SceneryTextureKey,
  step = 420
): SceneryProp[] {
  const props: SceneryProp[] = [];
  const offsetY =
    texture === 'prop_tree' ||
    texture === 'prop_pine_tree' ||
    texture === 'prop_palm_tree' ||
    texture === 'prop_dark_pillar'
      ? GROUND_TOP_Y - 48
      : texture === 'prop_cactus'
        ? GROUND_TOP_Y - 32
        : texture === 'prop_crystal'
          ? GROUND_TOP_Y - 28
          : texture === 'prop_coral'
            ? GROUND_TOP_Y - 22
            : GROUND_TOP_Y - 18;

  for (let x = 220; x < overworldWidth - 220; x += step) {
    const tileX = Math.floor(x / 32);
    const onSolid = segments.some(
      (s) => tileX >= s.startTileX + 2 && tileX <= s.endTileX - 2
    );
    if (onSolid) {
      props.push({ x, y: offsetY, texture });
    }
  }
  return props;
}

export function createCoinArc(startX: number, baseY: number, count = 3, stepX = 36, specialLast = false): CollectibleSpawn[] {
  const out: CollectibleSpawn[] = [];
  for (let i = 0; i < count; i++) {
    const arcY = i === Math.floor(count / 2) ? baseY - 18 : baseY;
    const kind: CollectibleKind = specialLast && i === count - 1 ? 'coin_special' : 'coin';
    out.push({ x: startX + i * stepX, y: arcY, kind });
  }
  return out;
}

export function createSecretRoomTiles(
  startTileX: number,
  endTileX: number,
  surface: GroundSurfaceType = 'underground'
): { ground: GroundSegment; blocks: BlockPlacement[] } {
  const minX = startTileX * 32 + 16;
  const maxX = endTileX * 32 + 16;
  const blocks: BlockPlacement[] = [
    { x: minX, y: 480, type: 'solid' },
    { x: minX, y: 448, type: 'solid' },
    { x: minX, y: 416, type: 'solid' },
    { x: minX, y: 384, type: 'solid' },
    { x: maxX, y: 480, type: 'solid' },
    { x: maxX, y: 448, type: 'solid' },
    { x: maxX, y: 416, type: 'solid' },
  ];
  return {
    ground: { startTileX, endTileX, surface },
    blocks,
  };
}

export function enemy(
  x: number,
  kind: EnemyKind,
  patrolMinX?: number,
  patrolMaxX?: number,
  yOffset = 0
): EnemySpawn {
  return {
    x,
    y: GROUND_TOP_Y - 24 - yOffset,
    kind,
    patrolMinX,
    patrolMaxX,
  };
}

export function buildStage(bp: StageBlueprint): LevelDefinition {
  const meta = getStageMeta(bp.index);
  const world = getWorldMeta(meta.worldNumber);
  const overworldWidth = bp.overworldWidth ?? (meta.isBossStage ? 3840 : 4160);
  const worldWidth = bp.worldWidth ?? overworldWidth;

  const autoScenery: SceneryProp[] = [...(bp.scenery ?? [])];
  if (bp.includeClouds) {
    autoScenery.push(...createClouds(overworldWidth));
  }
  if (bp.groundProp) {
    autoScenery.push(...createGroundProps(bp.groundSegments, overworldWidth, bp.groundProp));
  }

  return {
    index: bp.index,
    worldNumber: meta.worldNumber,
    stageLabel: meta.stageLabel,
    stageName: meta.stageName,
    environment: meta.environment as EnvironmentType,
    skyTopColor: bp.skyTopColor ?? world.skyTopColor,
    skyBottomColor: bp.skyBottomColor ?? world.skyBottomColor,
    overworldWidth,
    worldWidth,
    worldHeight: WORLD_HEIGHT,
    secretAreaMinX: bp.secretAreaMinX,
    playerStart: { x: 96, y: GROUND_TOP_Y - 40 },
    checkpoint: {
      x: bp.checkpointX ?? Math.round(overworldWidth * 0.5),
      y: GROUND_TOP_Y - 32,
    },
    goal: {
      x: bp.goalX ?? overworldWidth - 180,
      y: GROUND_TOP_Y - 112,
    },
    secretGoal: bp.secretGoal,
    boss: bp.boss,
    groundSegments: bp.groundSegments,
    fixedPlatforms: bp.fixedPlatforms ?? [],
    movingPlatforms: bp.movingPlatforms ?? [],
    blocks: bp.blocks ?? [],
    pipes: bp.pipes ?? [],
    waterZones: bp.waterZones ?? [],
    lavaZones: bp.lavaZones ?? [],
    hazardBlades: bp.hazardBlades ?? [],
    collectibles: bp.collectibles ?? [],
    enemies: bp.enemies ?? [],
    scenery: autoScenery,
  };
}
