import { GROUND_TOP_Y, LevelDefinition } from '../LevelManager';
import {
  buildStage,
  createCoinArc,
  enemy,
} from './levelHelper';

export const WORLD_LEVELS: LevelDefinition[] = [
  // 5-1: PRAIA DOS CORAIS
  buildStage({
    index: 16,
    surface: 'coral',
    overworldWidth: 4224,
    checkpointX: 2120,
    goalX: 4030,
    includeClouds: true,
    groundProp: 'prop_coral',
    groundSegments: [
      { startTileX: 0, endTileX: 20, surface: 'desert' },
      { startTileX: 21, endTileX: 60, surface: 'coral' },
      { startTileX: 61, endTileX: 82, surface: 'desert' },
      { startTileX: 83, endTileX: 118, surface: 'coral' },
      { startTileX: 119, endTileX: 131, surface: 'desert' },
    ],
    fixedPlatforms: [
      { x: 960, y: 240, tilesWide: 5 }, // Dry coral island above water!
      { x: 1480, y: 240, tilesWide: 4 },
      { x: 2360, y: 360, tilesWide: 4 },
      { x: 3040, y: 240, tilesWide: 5 }, // Dry breath island
      { x: 3480, y: 340, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 1740, y: 360, endX: 1860, endY: 280, speed: 80, behavior: 'linear' },
      { x: 2820, y: 400, endX: 2920, endY: 300, speed: 85, behavior: 'cycle' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'progressive_power' },
      { x: 1020, y: 120, type: 'question', reward: 'heart' },
      { x: 2400, y: 240, type: 'secret', reward: 'ice_flower' },
      { x: 3100, y: 120, type: 'question', reward: 'star' },
    ],
    waterZones: [
      { x: 672, y: 260, width: 1248, height: 252 },
      { x: 2656, y: 260, width: 1120, height: 252 },
    ],
    collectibles: [
      ...createCoinArc(400, 440, 3, 35, false),
      { x: 860, y: 390, kind: 'coin' },
      { x: 1020, y: 195, kind: 'clock' },
      { x: 1240, y: 380, kind: 'coin_special' },
      { x: 1540, y: 400, kind: 'clock' },
      { x: 2880, y: 380, kind: 'amulet' },
      { x: 3100, y: 195, kind: 'clock' },
      { x: 3540, y: 300, kind: 'coin_special' },
    ],
    enemies: [
      enemy(480, 'esporinho', 260, 620),
      { x: 960, y: 380, kind: 'peixe', patrolMinX: 740, patrolMaxX: 1360 },
      { x: 1460, y: 410, kind: 'peixe', patrolMinX: 1120, patrolMaxX: 1820 },
      enemy(2280, 'carapaca', 2020, 2580),
      { x: 2940, y: 380, kind: 'peixe', patrolMinX: 2720, patrolMaxX: 3320 },
      { x: 3420, y: 410, kind: 'peixe', patrolMinX: 3040, patrolMaxX: 3720 },
    ],
  }),

  // 5-2: CIDADE SUBMERSA (Com Saída Secreta!)
  buildStage({
    index: 17,
    surface: 'coral',
    overworldWidth: 4224,
    checkpointX: 2120,
    goalX: 4030,
    secretGoal: { x: 2640, y: 120 },
    groundProp: 'prop_coral',
    groundSegments: [
      { startTileX: 0, endTileX: 18, surface: 'coral' },
      { startTileX: 19, endTileX: 60, surface: 'coral' },
      { startTileX: 61, endTileX: 76, surface: 'underground' },
      { startTileX: 77, endTileX: 118, surface: 'coral' },
      { startTileX: 119, endTileX: 131, surface: 'coral' },
    ],
    fixedPlatforms: [
      { x: 840, y: 230, tilesWide: 4 },
      { x: 1440, y: 350, tilesWide: 4 },
      { x: 2440, y: 230, tilesWide: 7 }, // High path to secretGoal!
      { x: 3200, y: 230, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 1760, y: 340, endX: 1880, endY: 260, speed: 82, behavior: 'linear' },
      { x: 2920, y: 380, endX: 3040, endY: 280, speed: 88, behavior: 'cycle' },
    ],
    blocks: [
      { x: 280, y: 384, type: 'question', reward: 'ice_flower' },
      { x: 880, y: 110, type: 'question', reward: 'heart' },
      { x: 1480, y: 230, type: 'secret', reward: 'star' },
      { x: 2240, y: 360, type: 'question', reward: 'speed_feather' },
      { x: 3240, y: 110, type: 'question', reward: 'clock' },
    ],
    waterZones: [
      { x: 512, y: 250, width: 1440, height: 262 },
      { x: 2560, y: 250, width: 1248, height: 262 },
    ],
    collectibles: [
      { x: 760, y: 390, kind: 'coin' },
      { x: 1040, y: 380, kind: 'clock' },
      { x: 1280, y: 410, kind: 'coin_special' },
      { x: 2560, y: 185, kind: 'amulet' },
      { x: 2840, y: 410, kind: 'clock' },
      { x: 3360, y: 370, kind: 'coin_special' },
    ],
    enemies: [
      { x: 840, y: 380, kind: 'peixe', patrolMinX: 600, patrolMaxX: 1220 },
      { x: 1360, y: 420, kind: 'peixe', patrolMinX: 1020, patrolMaxX: 1740 },
      enemy(2200, 'cascudo', 1980, 2440),
      { x: 2860, y: 390, kind: 'peixe', patrolMinX: 2620, patrolMaxX: 3220 },
      { x: 3420, y: 410, kind: 'peixe', patrolMinX: 3060, patrolMaxX: 3740 },
    ],
  }),

  // 5-3: CORRENTES PROFUNDAS
  buildStage({
    index: 18,
    surface: 'coral',
    overworldWidth: 4224,
    checkpointX: 2120,
    goalX: 4030,
    groundProp: 'prop_coral',
    groundSegments: [
      { startTileX: 0, endTileX: 20, surface: 'coral' },
      { startTileX: 21, endTileX: 62, surface: 'coral' },
      { startTileX: 63, endTileX: 74, surface: 'coral' },
      { startTileX: 75, endTileX: 118, surface: 'coral' },
      { startTileX: 119, endTileX: 131, surface: 'coral' },
    ],
    fixedPlatforms: [
      { x: 960, y: 230, tilesWide: 4 },
      { x: 1520, y: 230, tilesWide: 4 },
      { x: 2840, y: 230, tilesWide: 4 },
      { x: 3360, y: 230, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 1840, y: 360, endX: 1960, endY: 280, speed: 88, behavior: 'cycle' },
      { x: 3560, y: 360, endX: 3680, endY: 280, speed: 92, behavior: 'linear' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'progressive_power' },
      { x: 1000, y: 110, type: 'question', reward: 'fire_flower' },
      { x: 1560, y: 110, type: 'secret', reward: 'heart' },
      { x: 2240, y: 360, type: 'question', reward: 'star' },
      { x: 2880, y: 110, type: 'question', reward: 'clock' },
    ],
    waterZones: [
      { x: 544, y: 250, width: 1472, height: 262 },
      { x: 2400, y: 250, width: 1408, height: 262 },
    ],
    hazardBlades: [
      { x: 1260, y: 440, endX: 1260, endY: 300, speed: 110 },
      { x: 3140, y: 440, endX: 3140, endY: 300, speed: 115 },
    ],
    collectibles: [
      { x: 800, y: 400, kind: 'clock' },
      { x: 1160, y: 370, kind: 'coin_special' },
      { x: 1400, y: 410, kind: 'clock' },
      { x: 2640, y: 390, kind: 'clock' },
      { x: 3020, y: 370, kind: 'amulet' },
      { x: 3440, y: 400, kind: 'clock' },
    ],
    enemies: [
      { x: 880, y: 390, kind: 'peixe', patrolMinX: 620, patrolMaxX: 1200 },
      { x: 1460, y: 420, kind: 'peixe', patrolMinX: 1100, patrolMaxX: 1860 },
      enemy(2160, 'sombra', 2040, 2360),
      { x: 2740, y: 380, kind: 'peixe', patrolMinX: 2480, patrolMaxX: 3060 },
      { x: 3320, y: 410, kind: 'peixe', patrolMinX: 3020, patrolMaxX: 3720 },
    ],
  }),

  // 5-4: PALÁCIO DO OCEANO (Chefão 5: Leviatã das Profundezas - isAquatic: true)
  buildStage({
    index: 19,
    surface: 'coral',
    overworldWidth: 3840,
    checkpointX: 1960,
    goalX: 3680,
    boss: {
      x: 3360,
      y: 350,
      arenaMinX: 2860,
      arenaMaxX: 3520,
      bossKey: 'boss_w5_leviathan',
      name: 'Leviatã das Profundezas',
      maxHp: 9,
      vulnerability: 'balanced',
      isAquatic: true,
    },
    groundSegments: [
      { startTileX: 0, endTileX: 20, surface: 'coral' },
      { startTileX: 21, endTileX: 52, surface: 'coral' },
      { startTileX: 53, endTileX: 68, surface: 'coral' },
      { startTileX: 69, endTileX: 119, surface: 'coral' },
    ],
    fixedPlatforms: [
      { x: 940, y: 230, tilesWide: 4 },
      { x: 1460, y: 230, tilesWide: 4 },
      { x: 2040, y: 240, tilesWide: 4 },
      { x: 3020, y: 230, tilesWide: 5 }, // Dry breathing platform above boss arena!
    ],
    movingPlatforms: [
      { x: 2460, y: 380, endX: 2560, endY: 280, speed: 90, behavior: 'cycle' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'progressive_power' },
      { x: 980, y: 110, type: 'question', reward: 'heart' },
      { x: 2080, y: 120, type: 'question', reward: 'fire_flower' },
      { x: 3080, y: 110, type: 'question', reward: 'ice_flower' },
    ],
    waterZones: [
      { x: 544, y: 250, width: 1184, height: 262 },
      { x: 2688, y: 250, width: 896, height: 262 },
    ],
    collectibles: [
      { x: 840, y: 390, kind: 'clock' },
      { x: 1280, y: 380, kind: 'coin_special' },
      { x: 2820, y: 390, kind: 'clock' },
      { x: 3080, y: 185, kind: 'clock' },
      { x: 3340, y: 400, kind: 'coin_special' },
    ],
    enemies: [
      { x: 920, y: 390, kind: 'peixe', patrolMinX: 640, patrolMaxX: 1260 },
      { x: 1420, y: 410, kind: 'peixe', patrolMinX: 1120, patrolMaxX: 1680 },
      enemy(1920, 'cascudo', 1760, 2140),
      { x: 2840, y: 400, kind: 'peixe', patrolMinX: 2720, patrolMaxX: 3020 },
    ],
  }),
];
