import { GROUND_TOP_Y, LevelDefinition } from '../LevelManager';
import {
  buildStage,
  createCoinArc,
  createSecretRoomTiles,
  enemy,
} from './levelHelper';

const w3Secret = createSecretRoomTiles(133, 152, 'underground');

export const WORLD_LEVELS: LevelDefinition[] = [
  // 3-1: ENTRADA DAS CAVERNAS
  buildStage({
    index: 8,
    surface: 'underground',
    overworldWidth: 4160,
    checkpointX: 2080,
    goalX: 3960,
    groundProp: 'prop_crystal',
    groundSegments: [
      { startTileX: 0, endTileX: 30, surface: 'underground' },
      { startTileX: 34, endTileX: 62, surface: 'underground' },
      { startTileX: 67, endTileX: 98, surface: 'underground' },
      { startTileX: 103, endTileX: 129, surface: 'underground' },
    ],
    fixedPlatforms: [
      { x: 440, y: 380, tilesWide: 4 },
      { x: 1200, y: 360, tilesWide: 4 },
      { x: 2240, y: 350, tilesWide: 4 },
      { x: 3420, y: 350, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 960, y: 440, endX: 1060, endY: 440, speed: 90, behavior: 'linear' },
      { x: 2010, y: 420, endX: 2110, endY: 330, speed: 90, behavior: 'cycle' },
      { x: 3160, y: 430, endX: 3260, endY: 430, speed: 95, behavior: 'linear' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'progressive_power' },
      { x: 500, y: 260, type: 'question', reward: 'speed_feather' },
      { x: 1240, y: 240, type: 'secret', reward: 'heart' },
      { x: 2280, y: 230, type: 'question', reward: 'fire_flower' },
      { x: 3460, y: 230, type: 'coin_block', reward: 'multi_coin' },
    ],
    pipes: [
      { x: 820, y: GROUND_TOP_Y - 32, kind: 'enemy' },
      { x: 2660, y: GROUND_TOP_Y - 32, kind: 'enemy' },
    ],
    collectibles: [
      ...createCoinArc(470, 335, 3, 32, false),
      ...createCoinArc(1220, 315, 3, 32, true),
      { x: 2280, y: 305, kind: 'amulet' },
      ...createCoinArc(3440, 305, 3, 32, true),
    ],
    enemies: [
      enemy(540, 'cascudo', 340, 760),
      enemy(1380, 'sombra', 1140, 1600),
      enemy(1780, 'torreta'),
      enemy(2420, 'carapaca', 2180, 2600),
      enemy(2920, 'cascudo', 2740, 3100),
      enemy(3620, 'sombra', 3360, 3840),
    ],
  }),

  // 3-2: MINA DOS CRISTAIS (Cano Roxo + Saída Secreta!)
  buildStage({
    index: 9,
    surface: 'underground',
    overworldWidth: 4224,
    worldWidth: 4864,
    secretAreaMinX: 4256,
    checkpointX: 2120,
    goalX: 4030,
    secretGoal: { x: 2640, y: 120 },
    groundProp: 'prop_crystal',
    groundSegments: [
      { startTileX: 0, endTileX: 28, surface: 'underground' },
      { startTileX: 33, endTileX: 60, surface: 'underground' },
      { startTileX: 65, endTileX: 95, surface: 'underground' },
      { startTileX: 100, endTileX: 131, surface: 'underground' },
      w3Secret.ground,
    ],
    fixedPlatforms: [
      { x: 460, y: 380, tilesWide: 4 },
      { x: 1180, y: 350, tilesWide: 4 },
      { x: 2240, y: 340, tilesWide: 4 },
      { x: 2480, y: 230, tilesWide: 7 }, // Leads to secretGoal!
      { x: 3440, y: 340, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 920, y: 430, endX: 1020, endY: 430, speed: 92, behavior: 'linear' },
      { x: 1960, y: 420, endX: 2040, endY: 320, speed: 92, behavior: 'cycle' },
      { x: 3060, y: 420, endX: 3160, endY: 420, speed: 95, behavior: 'vanishing' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'ice_flower' },
      { x: 510, y: 260, type: 'question', reward: 'heart' },
      { x: 1220, y: 230, type: 'secret', reward: 'star' },
      { x: 2280, y: 220, type: 'question', reward: 'speed_feather' },
      { x: 3480, y: 220, type: 'question', reward: 'clock' },
      ...w3Secret.blocks,
      { x: 4520, y: 352, type: 'question', reward: 'star' },
    ],
    pipes: [
      {
        x: 1580,
        y: GROUND_TOP_Y - 32,
        kind: 'secret_in',
        targetX: 4360,
        targetY: GROUND_TOP_Y - 90,
        targetEnv: 'underground',
      },
      {
        x: 4760,
        y: GROUND_TOP_Y - 32,
        kind: 'out',
        targetX: 2080,
        targetY: GROUND_TOP_Y - 80,
        targetEnv: 'underground',
      },
    ],
    hazardBlades: [
      { x: 1380, y: 470, endX: 1380, endY: 320, speed: 115 },
      { x: 2820, y: 470, endX: 2980, endY: 470, speed: 125 },
    ],
    collectibles: [
      ...createCoinArc(490, 335, 3, 32, true),
      { x: 2560, y: 185, kind: 'amulet' },
      { x: 3480, y: 295, kind: 'coin_special' },
      { x: 4460, y: 465, kind: 'amulet' },
      { x: 4550, y: 465, kind: 'coin_special' },
    ],
    enemies: [
      enemy(640, 'torreta'),
      enemy(1460, 'cascudo', 1120, 1520),
      enemy(2420, 'sombra', 2160, 2720),
      enemy(3340, 'carapaca', 3220, 3780),
      enemy(3760, 'torreta'),
    ],
  }),

  // 3-3: LABIRINTO SUBTERRÂNEO
  buildStage({
    index: 10,
    surface: 'underground',
    overworldWidth: 4224,
    checkpointX: 2120,
    goalX: 4030,
    groundProp: 'prop_crystal',
    groundSegments: [
      { startTileX: 0, endTileX: 26, surface: 'underground' },
      { startTileX: 31, endTileX: 60, surface: 'underground' },
      { startTileX: 65, endTileX: 94, surface: 'underground' },
      { startTileX: 99, endTileX: 131, surface: 'underground' },
    ],
    fixedPlatforms: [
      { x: 420, y: 390, tilesWide: 4 },
      { x: 640, y: 290, tilesWide: 4 },
      { x: 1360, y: 360, tilesWide: 4 },
      { x: 1620, y: 270, tilesWide: 4 },
      { x: 2360, y: 370, tilesWide: 4 },
      { x: 2720, y: 280, tilesWide: 4 },
      { x: 3480, y: 350, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 860, y: 440, endX: 960, endY: 440, speed: 95, behavior: 'falling' },
      { x: 1960, y: 420, endX: 2040, endY: 320, speed: 95, behavior: 'weight_reactive' },
      { x: 3040, y: 430, endX: 3140, endY: 350, speed: 100, behavior: 'cycle' },
    ],
    blocks: [
      { x: 280, y: 384, type: 'question', reward: 'progressive_power' },
      { x: 680, y: 170, type: 'question', reward: 'fire_flower' },
      { x: 1420, y: 240, type: 'vanish' },
      { x: 1680, y: 150, type: 'secret', reward: 'heart' },
      { x: 2760, y: 160, type: 'question', reward: 'star' },
      { x: 3520, y: 230, type: 'question', reward: 'clock' },
    ],
    hazardBlades: [
      { x: 1180, y: 470, endX: 1180, endY: 310, speed: 120 },
      { x: 2560, y: 470, endX: 2740, endY: 470, speed: 130 },
      { x: 3320, y: 470, endX: 3320, endY: 320, speed: 125 },
    ],
    collectibles: [
      ...createCoinArc(440, 345, 3, 32, false),
      ...createCoinArc(1650, 225, 3, 32, true),
      { x: 2400, y: 325, kind: 'amulet' },
      ...createCoinArc(3500, 305, 3, 32, true),
    ],
    enemies: [
      enemy(540, 'sombra', 320, 780),
      enemy(1120, 'torreta'),
      enemy(1460, 'cascudo', 1020, 1860),
      enemy(2340, 'saltitao', 2160, 2660),
      enemy(2920, 'torreta'),
      enemy(3660, 'sombra', 3240, 3920),
    ],
  }),

  // 3-4: FORTALEZA DAS ROCHAS (Chefão 3: Titã de Cristal - stomp_focus)
  buildStage({
    index: 11,
    surface: 'castle',
    overworldWidth: 3840,
    checkpointX: 1960,
    goalX: 3680,
    boss: {
      x: 3420,
      y: GROUND_TOP_Y - 60,
      arenaMinX: 2880,
      arenaMaxX: 3560,
      bossKey: 'boss_w3_crystal',
      name: 'Titã de Cristal',
      maxHp: 8,
      vulnerability: 'stomp_focus',
    },
    groundSegments: [
      { startTileX: 0, endTileX: 22, surface: 'underground' },
      { startTileX: 28, endTileX: 46, surface: 'castle' },
      { startTileX: 52, endTileX: 70, surface: 'castle' },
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
      { x: 750, y: 440, endX: 860, endY: 440, speed: 95, behavior: 'linear' },
      { x: 1520, y: 430, endX: 1640, endY: 350, speed: 98, behavior: 'cycle' },
      { x: 2280, y: 440, endX: 2380, endY: 440, speed: 98, behavior: 'linear' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'progressive_power' },
      { x: 500, y: 260, type: 'question', reward: 'heart' },
      { x: 1220, y: 230, type: 'question', reward: 'ice_flower' },
      { x: 2640, y: 384, type: 'question', reward: 'speed_feather' },
    ],
    pipes: [{ x: 1060, y: GROUND_TOP_Y - 32, kind: 'enemy' }],
    hazardBlades: [
      { x: 640, y: 470, endX: 640, endY: 320, speed: 125 },
      { x: 1360, y: 470, endX: 1460, endY: 470, speed: 125 },
      { x: 2560, y: 470, endX: 2560, endY: 320, speed: 130 },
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
