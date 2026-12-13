import { GROUND_TOP_Y, LevelDefinition } from '../LevelManager';
import {
  buildStage,
  createCoinArc,
  createSecretRoomTiles,
  enemy,
} from './levelHelper';

const w6Secret = createSecretRoomTiles(133, 152, 'underground');

export const WORLD_LEVELS: LevelDefinition[] = [
  // 6-1: DUNAS DOURADAS
  buildStage({
    index: 20,
    surface: 'desert',
    overworldWidth: 4224,
    checkpointX: 2120,
    goalX: 4030,
    includeClouds: true,
    groundProp: 'prop_palm_tree',
    groundSegments: [
      { startTileX: 0, endTileX: 28, surface: 'desert' },
      { startTileX: 33, endTileX: 64, surface: 'desert' },
      { startTileX: 69, endTileX: 98, surface: 'desert' },
      { startTileX: 103, endTileX: 131, surface: 'desert' },
    ],
    fixedPlatforms: [
      { x: 460, y: 390, tilesWide: 4 },
      { x: 1220, y: 350, tilesWide: 4 },
      { x: 2340, y: 360, tilesWide: 4 },
      { x: 3440, y: 340, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 960, y: 430, endX: 1060, endY: 430, speed: 95, behavior: 'linear' },
      { x: 2040, y: 420, endX: 2140, endY: 320, speed: 95, behavior: 'cycle' },
      { x: 3160, y: 430, endX: 3260, endY: 430, speed: 98, behavior: 'linear' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'progressive_power' },
      { x: 500, y: 260, type: 'question', reward: 'speed_feather' },
      { x: 1260, y: 230, type: 'secret', reward: 'heart' },
      { x: 2380, y: 240, type: 'question', reward: 'fire_flower' },
      { x: 3480, y: 220, type: 'question', reward: 'star' },
    ],
    pipes: [
      { x: 740, y: GROUND_TOP_Y - 32, kind: 'enemy' },
      { x: 2740, y: GROUND_TOP_Y - 32, kind: 'enemy' },
    ],
    collectibles: [
      ...createCoinArc(480, 345, 3, 32, false),
      ...createCoinArc(1240, 305, 3, 32, true),
      { x: 2380, y: 315, kind: 'amulet' },
      ...createCoinArc(3460, 295, 3, 32, true),
    ],
    enemies: [
      enemy(540, 'saltitao', 340, 680),
      enemy(1440, 'carapaca', 1120, 1860),
      { x: 1760, y: 250, kind: 'vespao', patrolMinX: 1520, patrolMaxX: 1960 },
      enemy(2500, 'cascudo', 2220, 2680),
      enemy(3560, 'sombra', 3320, 3860),
    ],
    scenery: [
      { x: 580, y: GROUND_TOP_Y - 32, texture: 'prop_cactus' },
      { x: 1620, y: GROUND_TOP_Y - 32, texture: 'prop_cactus' },
      { x: 2920, y: GROUND_TOP_Y - 32, texture: 'prop_cactus' },
    ],
  }),

  // 6-2: TEMPLO ENTERRADO (Cano Roxo + Saída Secreta!)
  buildStage({
    index: 21,
    surface: 'underground',
    overworldWidth: 4224,
    worldWidth: 4864,
    secretAreaMinX: 4256,
    checkpointX: 2120,
    goalX: 4030,
    secretGoal: { x: 2640, y: 120 },
    groundProp: 'prop_crystal',
    groundSegments: [
      { startTileX: 0, endTileX: 28, surface: 'desert' },
      { startTileX: 33, endTileX: 60, surface: 'underground' },
      { startTileX: 65, endTileX: 95, surface: 'underground' },
      { startTileX: 100, endTileX: 131, surface: 'desert' },
      w6Secret.ground,
    ],
    fixedPlatforms: [
      { x: 440, y: 380, tilesWide: 4 },
      { x: 1180, y: 350, tilesWide: 4 },
      { x: 2240, y: 340, tilesWide: 4 },
      { x: 2480, y: 230, tilesWide: 7 }, // Secret goal exit!
      { x: 3440, y: 340, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 920, y: 430, endX: 1020, endY: 430, speed: 95, behavior: 'linear' },
      { x: 1960, y: 420, endX: 2040, endY: 320, speed: 95, behavior: 'cycle' },
      { x: 3060, y: 420, endX: 3160, endY: 420, speed: 98, behavior: 'weight_reactive' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'fire_flower' },
      { x: 500, y: 260, type: 'question', reward: 'heart' },
      { x: 1220, y: 230, type: 'secret', reward: 'star' },
      { x: 2280, y: 220, type: 'question', reward: 'speed_feather' },
      { x: 3480, y: 220, type: 'question', reward: 'clock' },
      ...w6Secret.blocks,
      { x: 4520, y: 352, type: 'question', reward: 'amulet' },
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
      { x: 1380, y: 470, endX: 1380, endY: 320, speed: 120 },
      { x: 2820, y: 470, endX: 2980, endY: 470, speed: 130 },
    ],
    collectibles: [
      ...createCoinArc(460, 335, 3, 32, true),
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

  // 6-3: RUÍNAS ANTIGAS
  buildStage({
    index: 22,
    surface: 'desert',
    overworldWidth: 4224,
    checkpointX: 2120,
    goalX: 4030,
    includeClouds: true,
    groundProp: 'prop_cactus',
    groundSegments: [
      { startTileX: 0, endTileX: 22, surface: 'desert' },
      { startTileX: 28, endTileX: 54, surface: 'desert' },
      { startTileX: 60, endTileX: 88, surface: 'desert' },
      { startTileX: 94, endTileX: 131, surface: 'desert' },
    ],
    fixedPlatforms: [
      { x: 420, y: 380, tilesWide: 4 },
      { x: 1180, y: 340, tilesWide: 4 },
      { x: 2240, y: 350, tilesWide: 4 },
      { x: 3340, y: 330, tilesWide: 4 },
    ],
    movingPlatforms: [
      { x: 750, y: 430, endX: 860, endY: 430, speed: 100, behavior: 'falling' },
      { x: 1760, y: 410, endX: 1880, endY: 320, speed: 100, behavior: 'cycle' },
      { x: 2840, y: 420, endX: 2980, endY: 420, speed: 102, behavior: 'vanishing' },
    ],
    blocks: [
      { x: 280, y: 384, type: 'question', reward: 'progressive_power' },
      { x: 460, y: 250, type: 'question', reward: 'ice_flower' },
      { x: 1220, y: 220, type: 'falling_block' },
      { x: 1252, y: 220, type: 'secret', reward: 'heart' },
      { x: 2280, y: 220, type: 'question', reward: 'star' },
      { x: 3380, y: 210, type: 'question', reward: 'clock' },
    ],
    hazardBlades: [
      { x: 1460, y: 470, endX: 1460, endY: 310, speed: 125 },
      { x: 3160, y: 470, endX: 3340, endY: 470, speed: 135 },
    ],
    collectibles: [
      ...createCoinArc(440, 335, 3, 32, false),
      ...createCoinArc(1200, 295, 3, 32, true),
      { x: 2280, y: 305, kind: 'amulet' },
      ...createCoinArc(3360, 285, 3, 32, true),
    ],
    enemies: [
      enemy(520, 'carapaca', 320, 680),
      { x: 1060, y: 250, kind: 'vespao', patrolMinX: 900, patrolMaxX: 1280 },
      enemy(1560, 'saltitao', 1120, 1680),
      enemy(2420, 'sombra', 2160, 2760),
      enemy(3560, 'cascudo', 3220, 3900),
    ],
  }),

  // 6-4: FORTALEZA DO DESERTO (Chefão 6: Esfinge Mecânica - stomp_focus)
  buildStage({
    index: 23,
    surface: 'castle',
    overworldWidth: 3840,
    checkpointX: 1960,
    goalX: 3680,
    boss: {
      x: 3420,
      y: GROUND_TOP_Y - 60,
      arenaMinX: 2880,
      arenaMaxX: 3560,
      bossKey: 'boss_w6_sphinx',
      name: 'Esfinge Mecânica',
      maxHp: 9,
      vulnerability: 'stomp_focus',
    },
    groundSegments: [
      { startTileX: 0, endTileX: 22, surface: 'desert' },
      { startTileX: 28, endTileX: 46, surface: 'castle' },
      { startTileX: 52, endTileX: 70, surface: 'desert' },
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
      { x: 750, y: 440, endX: 860, endY: 440, speed: 98, behavior: 'linear' },
      { x: 1520, y: 430, endX: 1640, endY: 350, speed: 100, behavior: 'cycle' },
      { x: 2280, y: 440, endX: 2380, endY: 440, speed: 100, behavior: 'linear' },
    ],
    blocks: [
      { x: 300, y: 384, type: 'question', reward: 'progressive_power' },
      { x: 500, y: 260, type: 'question', reward: 'heart' },
      { x: 1220, y: 230, type: 'question', reward: 'speed_feather' },
      { x: 2640, y: 384, type: 'question', reward: 'star' },
    ],
    pipes: [{ x: 1060, y: GROUND_TOP_Y - 32, kind: 'enemy' }],
    hazardBlades: [
      { x: 640, y: 470, endX: 640, endY: 320, speed: 128 },
      { x: 1360, y: 470, endX: 1460, endY: 470, speed: 130 },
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
