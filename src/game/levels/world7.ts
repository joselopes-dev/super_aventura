import { GROUND_TOP_Y, LevelDefinition, WORLD_HEIGHT } from '../LevelManager';
import {
  buildStage,
  createCoinArc,
  enemy,
} from './levelHelper';

export const WORLD_LEVELS: LevelDefinition[] = [
  // 7-1: MONTANHAS VULCÂNICAS
  buildStage({
    index: 24,
    surface: 'lava',
    overworldWidth: 4224,
    checkpointX: 2120,
    goalX: 4030,
    groundProp: 'prop_volcano_vent',
    groundSegments: [
      { startTileX: 0, endTileX: 24, surface: 'lava' },
      { startTileX: 30, endTileX: 58, surface: 'lava' },
      { startTileX: 64, endTileX: 94, surface: 'lava' },
      { startTileX: 100, endTileX: 131, surface: 'lava' },
    ],
    fixedPlatforms: [
      { x: 440, y: 380, tilesWide: 4 },
      { x: 1200, y: 340, tilesWide: 4 },
      { x: 2240, y: 350, tilesWide: 4 },
      { x: 3440, y: 330, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 800, y: 430, endX: 920, endY: 430, speed: 98, behavior: 'linear' },
      { x: 1880, y: 410, endX: 2000, endY: 310, speed: 100, behavior: 'cycle' },
      { x: 3040, y: 420, endX: 3180, endY: 420, speed: 105, behavior: 'linear' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'ice_flower' },
      { x: 480, y: 260, type: 'question', reward: 'heart' },
      { x: 1240, y: 220, type: 'secret', reward: 'star' },
      { x: 2280, y: 230, type: 'question', reward: 'speed_feather' },
      { x: 3480, y: 210, type: 'question', reward: 'clock' },
    ],
    lavaZones: [
      { x: 768, y: WORLD_HEIGHT - 32, width: 192, height: 32 },
      { x: 1856, y: WORLD_HEIGHT - 32, width: 192, height: 32 },
      { x: 3008, y: WORLD_HEIGHT - 32, width: 192, height: 32 },
    ],
    hazardBlades: [
      { x: 1460, y: 470, endX: 1460, endY: 320, speed: 125 },
      { x: 2740, y: 470, endX: 2920, endY: 470, speed: 130 },
    ],
    collectibles: [
      ...createCoinArc(460, 335, 3, 32, true),
      { x: 1240, y: 295, kind: 'amulet' },
      { x: 2280, y: 305, kind: 'coin_special' },
      ...createCoinArc(3460, 285, 3, 32, true),
    ],
    enemies: [
      enemy(540, 'cascudo', 320, 740),
      enemy(1380, 'torreta'),
      enemy(2460, 'sombra', 2160, 2880),
      enemy(3580, 'carapaca', 3240, 3900),
    ],
  }),

  // 7-2: RIO DE LAVA
  buildStage({
    index: 25,
    surface: 'lava',
    overworldWidth: 4224,
    checkpointX: 2120,
    goalX: 4030,
    groundProp: 'prop_volcano_vent',
    groundSegments: [
      { startTileX: 0, endTileX: 20, surface: 'lava' },
      { startTileX: 34, endTileX: 52, surface: 'lava' },
      { startTileX: 66, endTileX: 84, surface: 'lava' },
      { startTileX: 98, endTileX: 131, surface: 'lava' },
    ],
    fixedPlatforms: [
      { x: 640, y: 410, tilesWide: 4 },
      { x: 1320, y: 360, tilesWide: 4 },
      { x: 1680, y: 410, tilesWide: 4 },
      { x: 2720, y: 400, tilesWide: 4 },
      { x: 3440, y: 350, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 810, y: 430, endX: 1020, endY: 430, speed: 102, behavior: 'linear' },
      { x: 1840, y: 420, endX: 2040, endY: 360, speed: 102, behavior: 'cycle' },
      { x: 2880, y: 430, endX: 3080, endY: 430, speed: 105, behavior: 'falling' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'progressive_power' },
      { x: 1360, y: 240, type: 'question', reward: 'ice_flower' },
      { x: 2240, y: 384, type: 'question', reward: 'heart' },
      { x: 2760, y: 270, type: 'secret', reward: 'star' },
      { x: 3480, y: 230, type: 'question', reward: 'clock' },
    ],
    lavaZones: [
      { x: 640, y: WORLD_HEIGHT - 32, width: 448, height: 32 },
      { x: 1664, y: WORLD_HEIGHT - 32, width: 448, height: 32 },
      { x: 2688, y: WORLD_HEIGHT - 32, width: 448, height: 32 },
    ],
    collectibles: [
      ...createCoinArc(660, 365, 3, 32, false),
      ...createCoinArc(1340, 315, 3, 32, true),
      { x: 2760, y: 355, kind: 'amulet' },
      ...createCoinArc(3460, 305, 3, 32, true),
    ],
    enemies: [
      enemy(460, 'esporinho', 220, 600),
      { x: 1000, y: 250, kind: 'vespao', patrolMinX: 840, patrolMaxX: 1220 },
      enemy(1440, 'cascudo', 1120, 1600),
      { x: 2000, y: 260, kind: 'vespao', patrolMinX: 1820, patrolMaxX: 2180 },
      enemy(2420, 'sombra', 2160, 2640),
      enemy(3560, 'torreta'),
    ],
  }),

  // 7-3: FÁBRICA DE ARMADILHAS (Com Saída Secreta!)
  buildStage({
    index: 26,
    surface: 'lava',
    overworldWidth: 4224,
    checkpointX: 2120,
    goalX: 4030,
    secretGoal: { x: 2640, y: 120 },
    groundProp: 'prop_volcano_vent',
    groundSegments: [
      { startTileX: 0, endTileX: 28, surface: 'castle' },
      { startTileX: 33, endTileX: 60, surface: 'lava' },
      { startTileX: 65, endTileX: 95, surface: 'castle' },
      { startTileX: 100, endTileX: 131, surface: 'lava' },
    ],
    fixedPlatforms: [
      { x: 460, y: 380, tilesWide: 4 },
      { x: 1200, y: 340, tilesWide: 4 },
      { x: 2240, y: 340, tilesWide: 4 },
      { x: 2480, y: 230, tilesWide: 7 }, // High path to secretGoal!
      { x: 3440, y: 340, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 920, y: 430, endX: 1020, endY: 430, speed: 102, behavior: 'linear' },
      { x: 1960, y: 420, endX: 2040, endY: 320, speed: 105, behavior: 'cycle' },
      { x: 3060, y: 420, endX: 3160, endY: 420, speed: 105, behavior: 'vanishing' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'ice_flower' },
      { x: 500, y: 260, type: 'question', reward: 'heart' },
      { x: 1240, y: 220, type: 'secret', reward: 'star' },
      { x: 2280, y: 220, type: 'question', reward: 'speed_feather' },
      { x: 3480, y: 220, type: 'question', reward: 'clock' },
    ],
    hazardBlades: [
      { x: 760, y: 470, endX: 760, endY: 310, speed: 130 },
      { x: 1460, y: 470, endX: 1620, endY: 470, speed: 135 },
      { x: 2820, y: 470, endX: 2980, endY: 470, speed: 135 },
      { x: 3680, y: 470, endX: 3680, endY: 310, speed: 135 },
    ],
    collectibles: [
      ...createCoinArc(480, 335, 3, 32, true),
      { x: 2560, y: 185, kind: 'amulet' },
      { x: 3480, y: 295, kind: 'coin_special' },
    ],
    enemies: [
      enemy(640, 'torreta'),
      enemy(1380, 'cascudo', 1120, 1580),
      enemy(2380, 'sombra', 2160, 2760),
      enemy(3340, 'torreta'),
    ],
  }),

  // 7-4: CASTELO DO VULCÃO (Chefão 7: Engenheiro Vulcânico - ice_weak)
  buildStage({
    index: 27,
    surface: 'castle',
    overworldWidth: 3840,
    checkpointX: 1960,
    goalX: 3680,
    boss: {
      x: 3420,
      y: GROUND_TOP_Y - 60,
      arenaMinX: 2880,
      arenaMaxX: 3560,
      bossKey: 'boss_w7_engineer',
      name: 'Engenheiro Vulcânico',
      maxHp: 10,
      vulnerability: 'ice_weak',
    },
    groundSegments: [
      { startTileX: 0, endTileX: 22, surface: 'lava' },
      { startTileX: 28, endTileX: 46, surface: 'castle' },
      { startTileX: 52, endTileX: 70, surface: 'lava' },
      { startTileX: 76, endTileX: 119, surface: 'castle' },
    ],
    fixedPlatforms: [
      { x: 460, y: 380, tilesWide: 4 },
      { x: 1180, y: 350, tilesWide: 4 },
      { x: 2040, y: 360, tilesWide: 4 },
      { x: 2980, y: 350, tilesWide: 4 },
      { x: 3320, y: 350, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 750, y: 440, endX: 860, endY: 440, speed: 102, behavior: 'linear' },
      { x: 1520, y: 430, endX: 1640, endY: 350, speed: 102, behavior: 'cycle' },
      { x: 2280, y: 440, endX: 2380, endY: 440, speed: 102, behavior: 'linear' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'ice_flower' },
      { x: 500, y: 260, type: 'question', reward: 'heart' },
      { x: 1220, y: 230, type: 'question', reward: 'ice_flower' },
      { x: 2640, y: 384, type: 'question', reward: 'ice_flower' },
    ],
    pipes: [{ x: 1060, y: GROUND_TOP_Y - 32, kind: 'enemy' }],
    lavaZones: [
      { x: 736, y: WORLD_HEIGHT - 32, width: 160, height: 32 },
      { x: 1504, y: WORLD_HEIGHT - 32, width: 160, height: 32 },
      { x: 2272, y: WORLD_HEIGHT - 32, width: 160, height: 32 },
    ],
    hazardBlades: [
      { x: 640, y: 470, endX: 640, endY: 320, speed: 130 },
      { x: 2560, y: 470, endX: 2560, endY: 320, speed: 135 },
    ],
    collectibles: [
      { x: 495, y: 335, kind: 'coin' },
      { x: 1220, y: 305, kind: 'coin_special' },
      { x: 2080, y: 315, kind: 'clock' },
      { x: 3020, y: 305, kind: 'coin' },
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
