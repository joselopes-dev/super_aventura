import { GROUND_TOP_Y, LevelDefinition } from '../LevelManager';
import {
  buildStage,
  createCoinArc,
  enemy,
} from './levelHelper';

export const WORLD_LEVELS: LevelDefinition[] = [
  // 4-1: VALE NEVADO
  buildStage({
    index: 12,
    surface: 'ice',
    overworldWidth: 4160,
    checkpointX: 2080,
    goalX: 3960,
    includeClouds: true,
    groundProp: 'prop_pine_tree',
    groundSegments: [
      { startTileX: 0, endTileX: 28, surface: 'ice' },
      { startTileX: 33, endTileX: 62, surface: 'ice' },
      { startTileX: 67, endTileX: 98, surface: 'ice' },
      { startTileX: 103, endTileX: 129, surface: 'ice' },
    ],
    fixedPlatforms: [
      { x: 440, y: 390, tilesWide: 4 },
      { x: 1180, y: 360, tilesWide: 4 },
      { x: 2240, y: 360, tilesWide: 4 },
      { x: 3380, y: 340, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 920, y: 430, endX: 1020, endY: 430, speed: 88, behavior: 'linear' },
      { x: 1990, y: 420, endX: 2090, endY: 320, speed: 90, behavior: 'cycle' },
      { x: 3160, y: 430, endX: 3260, endY: 430, speed: 92, behavior: 'linear' },
    ],
    blocks: [
      { x: 280, y: 384, type: 'question', reward: 'ice_flower' },
      { x: 480, y: 260, type: 'question', reward: 'heart' },
      { x: 1220, y: 240, type: 'secret', reward: 'fire_flower' },
      { x: 2280, y: 240, type: 'question', reward: 'speed_feather' },
      { x: 3420, y: 220, type: 'question', reward: 'star' },
    ],
    pipes: [
      { x: 640, y: GROUND_TOP_Y - 32, kind: 'solid' },
      { x: 2740, y: GROUND_TOP_Y - 32, kind: 'enemy' },
    ],
    collectibles: [
      ...createCoinArc(465, 345, 3, 32, true),
      ...createCoinArc(1200, 315, 3, 32, false),
      { x: 2280, y: 315, kind: 'amulet' },
      ...createCoinArc(3400, 295, 3, 32, true),
    ],
    enemies: [
      enemy(520, 'esporinho', 320, 600),
      enemy(1460, 'carapaca', 1120, 1920),
      { x: 1740, y: 260, kind: 'vespao', patrolMinX: 1520, patrolMaxX: 1960 },
      enemy(2460, 'sombra', 2200, 2700),
      enemy(3560, 'cascudo', 3320, 3860),
    ],
  }),

  // 4-2: MONTANHA ESCORREGADIA
  buildStage({
    index: 13,
    surface: 'ice',
    overworldWidth: 4224,
    checkpointX: 2120,
    goalX: 4030,
    includeClouds: true,
    groundProp: 'prop_pine_tree',
    groundSegments: [
      { startTileX: 0, endTileX: 24, surface: 'ice' },
      { startTileX: 30, endTileX: 56, surface: 'ice' },
      { startTileX: 62, endTileX: 90, surface: 'ice' },
      { startTileX: 96, endTileX: 131, surface: 'ice' },
    ],
    fixedPlatforms: [
      { x: 420, y: 380, tilesWide: 4 },
      { x: 1240, y: 350, tilesWide: 4 },
      { x: 2360, y: 350, tilesWide: 4 },
      { x: 3440, y: 330, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 800, y: 440, endX: 920, endY: 440, speed: 95, behavior: 'linear' },
      { x: 1840, y: 420, endX: 1940, endY: 320, speed: 95, behavior: 'cycle' },
      { x: 2920, y: 430, endX: 3040, endY: 430, speed: 100, behavior: 'falling' },
    ],
    blocks: [
      { x: 280, y: 384, type: 'question', reward: 'progressive_power' },
      { x: 460, y: 250, type: 'question', reward: 'fire_flower' },
      { x: 1280, y: 220, type: 'falling_block' },
      { x: 1312, y: 220, type: 'secret', reward: 'heart' },
      { x: 2400, y: 220, type: 'question', reward: 'ice_flower' },
      { x: 3480, y: 210, type: 'question', reward: 'clock' },
    ],
    hazardBlades: [
      { x: 1580, y: 470, endX: 1580, endY: 320, speed: 120 },
      { x: 3260, y: 470, endX: 3440, endY: 470, speed: 130 },
    ],
    collectibles: [
      ...createCoinArc(440, 335, 3, 32, false),
      ...createCoinArc(1260, 305, 3, 32, true),
      { x: 2400, y: 305, kind: 'amulet' },
      ...createCoinArc(3460, 285, 3, 32, true),
    ],
    enemies: [
      enemy(540, 'carapaca', 320, 740),
      { x: 1120, y: 250, kind: 'vespao', patrolMinX: 980, patrolMaxX: 1360 },
      enemy(1420, 'saltitao', 1120, 1740),
      enemy(2540, 'sombra', 2200, 2820),
      enemy(3660, 'cascudo', 3320, 3920),
    ],
  }),

  // 4-3: LAGO CONGELADO (Com Lago Submerso e Saída Secreta!)
  buildStage({
    index: 14,
    surface: 'ice',
    overworldWidth: 4480,
    checkpointX: 2240,
    goalX: 4280,
    secretGoal: { x: 2740, y: 120 },
    includeClouds: true,
    groundProp: 'prop_pine_tree',
    groundSegments: [
      { startTileX: 0, endTileX: 24, surface: 'ice' },
      { startTileX: 25, endTileX: 49, surface: 'ice' },
      { startTileX: 52, endTileX: 74, surface: 'ice' },
      { startTileX: 79, endTileX: 103, surface: 'ice' },
      { startTileX: 108, endTileX: 139, surface: 'ice' },
    ],
    fixedPlatforms: [
      { x: 440, y: 390, tilesWide: 3 },
      { x: 1080, y: 260, tilesWide: 4 },
      { x: 1800, y: 380, tilesWide: 4 },
      { x: 2560, y: 230, tilesWide: 7 }, // High path to secretGoal!
      { x: 2680, y: 360, tilesWide: 4 },
      { x: 3680, y: 340, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 1580, y: 420, endX: 1680, endY: 320, speed: 85, behavior: 'cycle' },
      { x: 2420, y: 430, endX: 2520, endY: 430, speed: 90, behavior: 'vanishing' },
      { x: 3340, y: 440, endX: 3440, endY: 360, speed: 90, behavior: 'falling' },
    ],
    blocks: [
      { x: 280, y: 384, type: 'question', reward: 'ice_flower' },
      { x: 312, y: 384, type: 'brick' },
      { x: 560, y: 260, type: 'secret', reward: 'star' },
      { x: 1840, y: 250, type: 'question', reward: 'speed_feather' },
      { x: 2740, y: 240, type: 'question', reward: 'heart' },
      { x: 3740, y: 220, type: 'coin_block', reward: 'multi_coin' },
    ],
    pipes: [
      { x: 640, y: GROUND_TOP_Y - 32, kind: 'solid' },
      { x: 2120, y: GROUND_TOP_Y - 32, kind: 'enemy' },
    ],
    waterZones: [{ x: 800, y: 280, width: 768, height: 232 }],
    collectibles: [
      { x: 465, y: 345, kind: 'coin' },
      { x: 497, y: 345, kind: 'coin_special' },
      { x: 920, y: 390, kind: 'coin' },
      { x: 1040, y: 390, kind: 'coin_special' },
      { x: 1240, y: 420, kind: 'clock' },
      { x: 1420, y: 350, kind: 'coin_special' },
      { x: 2640, y: 185, kind: 'amulet' },
      { x: 3720, y: 295, kind: 'amulet' },
    ],
    enemies: [
      enemy(520, 'esporinho', 300, 600),
      { x: 980, y: 400, kind: 'peixe', patrolMinX: 840, patrolMaxX: 1480 },
      { x: 1320, y: 340, kind: 'peixe', patrolMinX: 900, patrolMaxX: 1520 },
      enemy(1920, 'carapaca', 1700, 2050),
      { x: 2340, y: 280, kind: 'vespao', patrolMinX: 2200, patrolMaxX: 2560 },
      enemy(2840, 'sombra', 2560, 3180),
      enemy(3820, 'cascudo', 3540, 4140),
    ],
  }),

  // 4-4: CASTELO DE GELO (Chefão 4: Yeti Guardião - fire_weak)
  buildStage({
    index: 15,
    surface: 'ice',
    overworldWidth: 3840,
    checkpointX: 1960,
    goalX: 3680,
    boss: {
      x: 3420,
      y: GROUND_TOP_Y - 60,
      arenaMinX: 2880,
      arenaMaxX: 3560,
      bossKey: 'boss_w4_yeti',
      name: 'Yeti Guardião',
      maxHp: 8,
      vulnerability: 'fire_weak',
    },
    groundSegments: [
      { startTileX: 0, endTileX: 22, surface: 'ice' },
      { startTileX: 28, endTileX: 46, surface: 'ice' },
      { startTileX: 52, endTileX: 70, surface: 'castle' },
      { startTileX: 76, endTileX: 119, surface: 'ice' },
    ],
    fixedPlatforms: [
      { x: 460, y: 380, tilesWide: 4 },
      { x: 1180, y: 360, tilesWide: 4 },
      { x: 2040, y: 360, tilesWide: 4 },
      { x: 2980, y: 360, tilesWide: 4 },
      { x: 3320, y: 360, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 750, y: 440, endX: 860, endY: 440, speed: 95, behavior: 'linear' },
      { x: 1520, y: 430, endX: 1640, endY: 360, speed: 95, behavior: 'cycle' },
      { x: 2280, y: 440, endX: 2380, endY: 440, speed: 98, behavior: 'linear' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'fire_flower' },
      { x: 500, y: 260, type: 'question', reward: 'heart' },
      { x: 1220, y: 240, type: 'question', reward: 'fire_flower' },
      { x: 2640, y: 384, type: 'question', reward: 'fire_flower' },
    ],
    pipes: [{ x: 1060, y: GROUND_TOP_Y - 32, kind: 'enemy' }],
    hazardBlades: [
      { x: 640, y: 470, endX: 640, endY: 320, speed: 125 },
      { x: 2560, y: 470, endX: 2560, endY: 320, speed: 130 },
    ],
    collectibles: [
      { x: 495, y: 335, kind: 'coin' },
      { x: 1220, y: 315, kind: 'coin_special' },
      { x: 2080, y: 315, kind: 'clock' },
      { x: 3020, y: 315, kind: 'coin' },
      { x: 3360, y: 315, kind: 'coin_special' },
    ],
    enemies: [
      enemy(540, 'cascudo', 340, 700),
      enemy(1280, 'torreta'),
      enemy(1860, 'sombra', 1700, 2200),
      enemy(2540, 'carapaca', 2450, 2780),
    ],
  }),
];
