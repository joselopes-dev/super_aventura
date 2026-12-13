import { GROUND_TOP_Y, LevelDefinition, WORLD_HEIGHT } from '../LevelManager';
import {
  buildStage,
  createCoinArc,
  enemy,
} from './levelHelper';

export const WORLD_LEVELS: LevelDefinition[] = [
  // 8-1: FLORESTA SOMBRIA
  buildStage({
    index: 28,
    surface: 'underground',
    overworldWidth: 4224,
    checkpointX: 2120,
    goalX: 4030,
    groundProp: 'prop_dark_pillar',
    groundSegments: [
      { startTileX: 0, endTileX: 26, surface: 'underground' },
      { startTileX: 31, endTileX: 60, surface: 'castle' },
      { startTileX: 65, endTileX: 94, surface: 'underground' },
      { startTileX: 99, endTileX: 131, surface: 'castle' },
    ],
    fixedPlatforms: [
      { x: 440, y: 380, tilesWide: 4 },
      { x: 1200, y: 340, tilesWide: 4 },
      { x: 2240, y: 350, tilesWide: 4 },
      { x: 3440, y: 330, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 870, y: 430, endX: 960, endY: 430, speed: 105, behavior: 'linear' },
      { x: 1960, y: 410, endX: 2060, endY: 310, speed: 105, behavior: 'cycle' },
      { x: 3040, y: 420, endX: 3150, endY: 420, speed: 108, behavior: 'linear' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'fire_flower' },
      { x: 480, y: 260, type: 'question', reward: 'heart' },
      { x: 1240, y: 220, type: 'secret', reward: 'star' },
      { x: 2280, y: 230, type: 'question', reward: 'speed_feather' },
      { x: 3480, y: 210, type: 'question', reward: 'clock' },
    ],
    hazardBlades: [
      { x: 1460, y: 470, endX: 1460, endY: 310, speed: 135 },
      { x: 2740, y: 470, endX: 2920, endY: 470, speed: 140 },
    ],
    collectibles: [
      ...createCoinArc(460, 335, 3, 32, true),
      { x: 1240, y: 295, kind: 'amulet' },
      { x: 2280, y: 305, kind: 'coin_special' },
      ...createCoinArc(3460, 285, 3, 32, true),
    ],
    enemies: [
      enemy(560, 'sombra', 320, 800),
      enemy(1380, 'torreta'),
      enemy(1680, 'cascudo', 1120, 1860),
      enemy(2460, 'sombra', 2160, 2880),
      enemy(3580, 'carapaca', 3240, 3900),
    ],
  }),

  // 8-2: TORRES DAS ILUSÕES (Com Saída Secreta!)
  buildStage({
    index: 29,
    surface: 'castle',
    overworldWidth: 4224,
    checkpointX: 2120,
    goalX: 4030,
    secretGoal: { x: 2640, y: 120 },
    groundProp: 'prop_dark_pillar',
    groundSegments: [
      { startTileX: 0, endTileX: 22, surface: 'castle' },
      { startTileX: 28, endTileX: 54, surface: 'castle' },
      { startTileX: 60, endTileX: 88, surface: 'castle' },
      { startTileX: 94, endTileX: 131, surface: 'castle' },
    ],
    fixedPlatforms: [
      { x: 420, y: 380, tilesWide: 4 },
      { x: 1200, y: 340, tilesWide: 4 },
      { x: 2240, y: 340, tilesWide: 4 },
      { x: 2480, y: 230, tilesWide: 7 }, // High tower leading to secretGoal!
      { x: 3440, y: 340, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 750, y: 430, endX: 860, endY: 430, speed: 105, behavior: 'vanishing' },
      { x: 1760, y: 410, endX: 1880, endY: 320, speed: 105, behavior: 'cycle' },
      { x: 2840, y: 420, endX: 2980, endY: 420, speed: 108, behavior: 'vanishing' },
    ],
    blocks: [
      { x: 280, y: 384, type: 'question', reward: 'progressive_power' },
      { x: 460, y: 250, type: 'question', reward: 'ice_flower' },
      { x: 1240, y: 220, type: 'vanish' },
      { x: 1272, y: 220, type: 'secret', reward: 'heart' },
      { x: 2280, y: 220, type: 'question', reward: 'star' },
      { x: 3480, y: 220, type: 'question', reward: 'clock' },
    ],
    hazardBlades: [
      { x: 1460, y: 470, endX: 1460, endY: 310, speed: 135 },
      { x: 3200, y: 470, endX: 3360, endY: 470, speed: 140 },
    ],
    collectibles: [
      ...createCoinArc(440, 335, 3, 32, true),
      { x: 2560, y: 185, kind: 'amulet' },
      { x: 3480, y: 295, kind: 'coin_special' },
    ],
    enemies: [
      enemy(540, 'sombra', 320, 680),
      enemy(1180, 'torreta'),
      enemy(1560, 'cascudo', 1000, 1680),
      enemy(2420, 'sombra', 2080, 2760),
      enemy(3660, 'torreta'),
    ],
  }),

  // 8-3: CORREDOR DAS ARMADILHAS
  buildStage({
    index: 30,
    surface: 'castle',
    overworldWidth: 4224,
    checkpointX: 2120,
    goalX: 4030,
    groundProp: 'prop_dark_pillar',
    groundSegments: [
      { startTileX: 0, endTileX: 24, surface: 'castle' },
      { startTileX: 30, endTileX: 56, surface: 'castle' },
      { startTileX: 62, endTileX: 90, surface: 'castle' },
      { startTileX: 96, endTileX: 131, surface: 'castle' },
    ],
    fixedPlatforms: [
      { x: 460, y: 380, tilesWide: 4 },
      { x: 1200, y: 340, tilesWide: 4 },
      { x: 2240, y: 340, tilesWide: 4 },
      { x: 3440, y: 340, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 800, y: 430, endX: 920, endY: 430, speed: 110, behavior: 'falling' },
      { x: 1840, y: 410, endX: 1960, endY: 310, speed: 110, behavior: 'cycle' },
      { x: 2920, y: 420, endX: 3040, endY: 420, speed: 110, behavior: 'linear' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'fire_flower' },
      { x: 500, y: 260, type: 'question', reward: 'heart' },
      { x: 1240, y: 220, type: 'secret', reward: 'star' },
      { x: 2280, y: 220, type: 'question', reward: 'speed_feather' },
      { x: 3480, y: 220, type: 'question', reward: 'clock' },
    ],
    lavaZones: [
      { x: 768, y: WORLD_HEIGHT - 32, width: 192, height: 32 },
      { x: 1792, y: WORLD_HEIGHT - 32, width: 192, height: 32 },
      { x: 2880, y: WORLD_HEIGHT - 32, width: 192, height: 32 },
    ],
    hazardBlades: [
      { x: 640, y: 470, endX: 640, endY: 310, speed: 140 },
      { x: 1460, y: 470, endX: 1620, endY: 470, speed: 145 },
      { x: 2560, y: 470, endX: 2560, endY: 310, speed: 140 },
      { x: 3680, y: 470, endX: 3680, endY: 310, speed: 145 },
    ],
    collectibles: [
      ...createCoinArc(480, 335, 3, 32, true),
      { x: 1240, y: 295, kind: 'amulet' },
      { x: 2280, y: 305, kind: 'coin_special' },
      ...createCoinArc(3460, 295, 3, 32, true),
    ],
    enemies: [
      enemy(540, 'cascudo', 340, 720),
      enemy(1380, 'torreta'),
      enemy(2420, 'sombra', 2160, 2800),
      enemy(3340, 'torreta'),
    ],
  }),

  // 8-4: CASTELO DO CHEFE SUPREMO (Chefão Final: Senhor Umbra - 3 Etapas, maxHp: 12)
  buildStage({
    index: 31,
    surface: 'castle',
    overworldWidth: 3840,
    checkpointX: 1960,
    goalX: 3680,
    boss: {
      x: 3420,
      y: GROUND_TOP_Y - 64,
      arenaMinX: 2860,
      arenaMaxX: 3560,
      bossKey: 'boss_w8_umbra',
      name: 'Senhor Umbra',
      maxHp: 12,
      vulnerability: 'balanced',
      multiPhase: true,
    },
    groundSegments: [
      { startTileX: 0, endTileX: 22, surface: 'castle' },
      { startTileX: 28, endTileX: 46, surface: 'castle' },
      { startTileX: 52, endTileX: 70, surface: 'castle' },
      { startTileX: 76, endTileX: 119, surface: 'castle' },
    ],
    fixedPlatforms: [
      { x: 460, y: 380, tilesWide: 4 },
      { x: 1180, y: 350, tilesWide: 4 },
      { x: 2040, y: 360, tilesWide: 4 },
      { x: 2960, y: 350, tilesWide: 4 },
      { x: 3320, y: 350, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 750, y: 440, endX: 860, endY: 440, speed: 108, behavior: 'linear' },
      { x: 1520, y: 430, endX: 1640, endY: 350, speed: 108, behavior: 'cycle' },
      { x: 2280, y: 440, endX: 2380, endY: 440, speed: 108, behavior: 'linear' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'fire_flower' },
      { x: 500, y: 260, type: 'question', reward: 'heart' },
      { x: 1220, y: 230, type: 'question', reward: 'ice_flower' },
      { x: 2080, y: 230, type: 'question', reward: 'star' },
      { x: 2640, y: 384, type: 'question', reward: 'fire_flower' },
    ],
    pipes: [{ x: 1060, y: GROUND_TOP_Y - 32, kind: 'enemy' }],
    lavaZones: [
      { x: 736, y: WORLD_HEIGHT - 32, width: 160, height: 32 },
      { x: 1504, y: WORLD_HEIGHT - 32, width: 160, height: 32 },
      { x: 2272, y: WORLD_HEIGHT - 32, width: 160, height: 32 },
    ],
    hazardBlades: [
      { x: 640, y: 470, endX: 640, endY: 320, speed: 135 },
      { x: 2560, y: 470, endX: 2560, endY: 320, speed: 140 },
    ],
    collectibles: [
      { x: 495, y: 335, kind: 'coin' },
      { x: 1220, y: 305, kind: 'coin_special' },
      { x: 2080, y: 315, kind: 'clock' },
      { x: 3000, y: 305, kind: 'heart' },
      { x: 3360, y: 305, kind: 'coin_special' },
    ],
    enemies: [
      enemy(540, 'cascudo', 340, 700),
      enemy(1280, 'torreta'),
      enemy(1860, 'sombra', 1700, 2200),
      enemy(2540, 'carapaca', 2450, 2780),
    ],
  }),
];
