import { EnvironmentType } from './GameState';

export type WorldTheme =
  | 'grass'
  | 'forest'
  | 'underground'
  | 'ice'
  | 'water'
  | 'desert'
  | 'lava'
  | 'castle';

export type BossKey =
  | 'boss_w1_magma'
  | 'boss_w2_roots'
  | 'boss_w3_crystal'
  | 'boss_w4_yeti'
  | 'boss_w5_leviathan'
  | 'boss_w6_sphinx'
  | 'boss_w7_engineer'
  | 'boss_w8_umbra';

export interface WorldMeta {
  worldNumber: number;
  name: string;
  subtitle: string;
  theme: WorldTheme;
  accentHex: string;
  cardBgClass: string;
  skyTopColor: string;
  skyBottomColor: string;
  bossName: string;
  bossKey: BossKey;
  unlockRequirementText: string;
}

export interface StageMeta {
  index: number;
  worldNumber: number;
  stageNumber: number;
  stageLabel: string;
  stageName: string;
  environment: EnvironmentType;
  worldTheme: WorldTheme;
  isBossStage: boolean;
  hasSecretGoal: boolean;
  bossKey?: BossKey;
  parTimeSeconds: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
}

export const TOTAL_WORLDS = 8;
export const TOTAL_STAGES = 32;

export const WORLDS: WorldMeta[] = [
  {
    worldNumber: 1,
    name: 'Reino Verde',
    subtitle: 'Planícies ensolaradas, colinas e o primeiro castelo',
    theme: 'grass',
    accentHex: '#22c55e',
    cardBgClass: 'from-emerald-950/90 to-slate-950/95 border-emerald-500/40',
    skyTopColor: '#2563eb',
    skyBottomColor: '#7dd3fc',
    bossName: 'Guardião de Magma',
    bossKey: 'boss_w1_magma',
    unlockRequirementText: 'Disponível desde o início',
  },
  {
    worldNumber: 2,
    name: 'Floresta Encantada',
    subtitle: 'Bosques densos, copas gigantes e sombras antigas',
    theme: 'forest',
    accentHex: '#10b981',
    cardBgClass: 'from-teal-950/90 to-slate-950/95 border-teal-500/40',
    skyTopColor: '#064e3b',
    skyBottomColor: '#6ee7b7',
    bossName: 'Guardião das Raízes',
    bossKey: 'boss_w2_roots',
    unlockRequirementText: 'Vença o Mundo 1 (1-4)',
  },
  {
    worldNumber: 3,
    name: 'Reino Subterrâneo',
    subtitle: 'Cavernas profundas, minas de cristal e labirintos',
    theme: 'underground',
    accentHex: '#818cf8',
    cardBgClass: 'from-indigo-950/90 to-slate-950/95 border-indigo-500/40',
    skyTopColor: '#09090b',
    skyBottomColor: '#1e1b4b',
    bossName: 'Titã de Cristal',
    bossKey: 'boss_w3_crystal',
    unlockRequirementText: 'Vença o Mundo 2 (2-4)',
  },
  {
    worldNumber: 4,
    name: 'Montanhas Geladas',
    subtitle: 'Vales nevados, pistas escorregadias e lagos glaciais',
    theme: 'ice',
    accentHex: '#38bdf8',
    cardBgClass: 'from-sky-950/90 to-slate-950/95 border-sky-500/40',
    skyTopColor: '#0284c7',
    skyBottomColor: '#bae6fd',
    bossName: 'Yeti Guardião',
    bossKey: 'boss_w4_yeti',
    unlockRequirementText: 'Vença o Mundo 3 (3-4)',
  },
  {
    worldNumber: 5,
    name: 'Reino Aquático',
    subtitle: 'Recifes de coral, ruínas submersas e correntes abissais',
    theme: 'water',
    accentHex: '#06b6d4',
    cardBgClass: 'from-cyan-950/90 to-slate-950/95 border-cyan-500/40',
    skyTopColor: '#0c4a6e',
    skyBottomColor: '#38bdf8',
    bossName: 'Leviatã das Profundezas',
    bossKey: 'boss_w5_leviathan',
    unlockRequirementText: 'Vença o Mundo 4 (4-4)',
  },
  {
    worldNumber: 6,
    name: 'Deserto Perdido',
    subtitle: 'Dunas escaldantes, templos soterrados e ruínas douradas',
    theme: 'desert',
    accentHex: '#f59e0b',
    cardBgClass: 'from-amber-950/90 to-slate-950/95 border-amber-500/40',
    skyTopColor: '#b45309',
    skyBottomColor: '#fde68a',
    bossName: 'Esfinge Mecânica',
    bossKey: 'boss_w6_sphinx',
    unlockRequirementText: 'Vença o Mundo 5 (5-4)',
  },
  {
    worldNumber: 7,
    name: 'Vulcão de Magma',
    subtitle: 'Encostas vulcânicas, rios de lava e forjas de aço',
    theme: 'lava',
    accentHex: '#f97316',
    cardBgClass: 'from-orange-950/90 to-slate-950/95 border-orange-500/40',
    skyTopColor: '#450a0a',
    skyBottomColor: '#ea580c',
    bossName: 'Engenheiro Vulcânico',
    bossKey: 'boss_w7_engineer',
    unlockRequirementText: 'Vença o Mundo 6 (6-4)',
  },
  {
    worldNumber: 8,
    name: 'Castelo das Sombras',
    subtitle: 'Floresta sombria, torres ilusórias e o duelo supremo',
    theme: 'castle',
    accentHex: '#e11d48',
    cardBgClass: 'from-rose-950/90 to-slate-950/95 border-rose-500/40',
    skyTopColor: '#09090b',
    skyBottomColor: '#311042',
    bossName: 'Senhor Umbra',
    bossKey: 'boss_w8_umbra',
    unlockRequirementText: 'Vença o Mundo 7 (7-4)',
  },
];

export const STAGE_META: StageMeta[] = [
  // MUNDO 1 — REINO VERDE
  {
    index: 0,
    worldNumber: 1,
    stageNumber: 1,
    stageLabel: '1-1',
    stageName: 'Pradaria do Amanhecer',
    environment: 'grass',
    worldTheme: 'grass',
    isBossStage: false,
    hasSecretGoal: false,
    parTimeSeconds: 150,
  },
  {
    index: 1,
    worldNumber: 1,
    stageNumber: 2,
    stageLabel: '1-2',
    stageName: 'Colinas dos Cogumelos',
    environment: 'grass',
    worldTheme: 'grass',
    isBossStage: false,
    hasSecretGoal: false,
    parTimeSeconds: 150,
  },
  {
    index: 2,
    worldNumber: 1,
    stageNumber: 3,
    stageLabel: '1-3',
    stageName: 'Travessia das Plataformas',
    environment: 'grass',
    worldTheme: 'grass',
    isBossStage: false,
    hasSecretGoal: true,
    parTimeSeconds: 145,
  },
  {
    index: 3,
    worldNumber: 1,
    stageNumber: 4,
    stageLabel: '1-4',
    stageName: 'Castelo do Guardião de Magma',
    environment: 'castle',
    worldTheme: 'grass',
    isBossStage: true,
    hasSecretGoal: false,
    bossKey: 'boss_w1_magma',
    parTimeSeconds: 135,
  },

  // MUNDO 2 — FLORESTA ENCANTADA
  {
    index: 4,
    worldNumber: 2,
    stageNumber: 1,
    stageLabel: '2-1',
    stageName: 'Bosque dos Cipós',
    environment: 'forest',
    worldTheme: 'forest',
    isBossStage: false,
    hasSecretGoal: false,
    parTimeSeconds: 145,
  },
  {
    index: 5,
    worldNumber: 2,
    stageNumber: 2,
    stageLabel: '2-2',
    stageName: 'Árvores Gigantes',
    environment: 'forest',
    worldTheme: 'forest',
    isBossStage: false,
    hasSecretGoal: true,
    parTimeSeconds: 145,
  },
  {
    index: 6,
    worldNumber: 2,
    stageNumber: 3,
    stageLabel: '2-3',
    stageName: 'Floresta das Sombras',
    environment: 'underground',
    worldTheme: 'forest',
    isBossStage: false,
    hasSecretGoal: false,
    parTimeSeconds: 140,
  },
  {
    index: 7,
    worldNumber: 2,
    stageNumber: 4,
    stageLabel: '2-4',
    stageName: 'Castelo das Raízes',
    environment: 'castle',
    worldTheme: 'forest',
    isBossStage: true,
    hasSecretGoal: false,
    bossKey: 'boss_w2_roots',
    parTimeSeconds: 135,
  },

  // MUNDO 3 — REINO SUBTERRÂNEO
  {
    index: 8,
    worldNumber: 3,
    stageNumber: 1,
    stageLabel: '3-1',
    stageName: 'Entrada das Cavernas',
    environment: 'underground',
    worldTheme: 'underground',
    isBossStage: false,
    hasSecretGoal: false,
    parTimeSeconds: 140,
  },
  {
    index: 9,
    worldNumber: 3,
    stageNumber: 2,
    stageLabel: '3-2',
    stageName: 'Mina dos Cristais',
    environment: 'underground',
    worldTheme: 'underground',
    isBossStage: false,
    hasSecretGoal: true,
    parTimeSeconds: 140,
  },
  {
    index: 10,
    worldNumber: 3,
    stageNumber: 3,
    stageLabel: '3-3',
    stageName: 'Labirinto Subterrâneo',
    environment: 'underground',
    worldTheme: 'underground',
    isBossStage: false,
    hasSecretGoal: false,
    parTimeSeconds: 135,
  },
  {
    index: 11,
    worldNumber: 3,
    stageNumber: 4,
    stageLabel: '3-4',
    stageName: 'Fortaleza das Rochas',
    environment: 'castle',
    worldTheme: 'underground',
    isBossStage: true,
    hasSecretGoal: false,
    bossKey: 'boss_w3_crystal',
    parTimeSeconds: 130,
  },

  // MUNDO 4 — MONTANHAS GELADAS
  {
    index: 12,
    worldNumber: 4,
    stageNumber: 1,
    stageLabel: '4-1',
    stageName: 'Vale Nevado',
    environment: 'ice',
    worldTheme: 'ice',
    isBossStage: false,
    hasSecretGoal: false,
    parTimeSeconds: 140,
  },
  {
    index: 13,
    worldNumber: 4,
    stageNumber: 2,
    stageLabel: '4-2',
    stageName: 'Montanha Escorregadia',
    environment: 'ice',
    worldTheme: 'ice',
    isBossStage: false,
    hasSecretGoal: false,
    parTimeSeconds: 135,
  },
  {
    index: 14,
    worldNumber: 4,
    stageNumber: 3,
    stageLabel: '4-3',
    stageName: 'Lago Congelado',
    environment: 'ice',
    worldTheme: 'ice',
    isBossStage: false,
    hasSecretGoal: true,
    parTimeSeconds: 135,
  },
  {
    index: 15,
    worldNumber: 4,
    stageNumber: 4,
    stageLabel: '4-4',
    stageName: 'Castelo de Gelo',
    environment: 'ice',
    worldTheme: 'ice',
    isBossStage: true,
    hasSecretGoal: false,
    bossKey: 'boss_w4_yeti',
    parTimeSeconds: 130,
  },

  // MUNDO 5 — REINO AQUÁTICO
  {
    index: 16,
    worldNumber: 5,
    stageNumber: 1,
    stageLabel: '5-1',
    stageName: 'Praia dos Corais',
    environment: 'water',
    worldTheme: 'water',
    isBossStage: false,
    hasSecretGoal: false,
    parTimeSeconds: 145,
  },
  {
    index: 17,
    worldNumber: 5,
    stageNumber: 2,
    stageLabel: '5-2',
    stageName: 'Cidade Submersa',
    environment: 'water',
    worldTheme: 'water',
    isBossStage: false,
    hasSecretGoal: true,
    parTimeSeconds: 140,
  },
  {
    index: 18,
    worldNumber: 5,
    stageNumber: 3,
    stageLabel: '5-3',
    stageName: 'Correntes Profundas',
    environment: 'water',
    worldTheme: 'water',
    isBossStage: false,
    hasSecretGoal: false,
    parTimeSeconds: 135,
  },
  {
    index: 19,
    worldNumber: 5,
    stageNumber: 4,
    stageLabel: '5-4',
    stageName: 'Palácio do Oceano',
    environment: 'water',
    worldTheme: 'water',
    isBossStage: true,
    hasSecretGoal: false,
    bossKey: 'boss_w5_leviathan',
    parTimeSeconds: 130,
  },

  // MUNDO 6 — DESERTO PERDIDO
  {
    index: 20,
    worldNumber: 6,
    stageNumber: 1,
    stageLabel: '6-1',
    stageName: 'Dunas Douradas',
    environment: 'desert',
    worldTheme: 'desert',
    isBossStage: false,
    hasSecretGoal: false,
    parTimeSeconds: 140,
  },
  {
    index: 21,
    worldNumber: 6,
    stageNumber: 2,
    stageLabel: '6-2',
    stageName: 'Templo Enterrado',
    environment: 'underground',
    worldTheme: 'desert',
    isBossStage: false,
    hasSecretGoal: true,
    parTimeSeconds: 135,
  },
  {
    index: 22,
    worldNumber: 6,
    stageNumber: 3,
    stageLabel: '6-3',
    stageName: 'Ruínas Antigas',
    environment: 'desert',
    worldTheme: 'desert',
    isBossStage: false,
    hasSecretGoal: false,
    parTimeSeconds: 135,
  },
  {
    index: 23,
    worldNumber: 6,
    stageNumber: 4,
    stageLabel: '6-4',
    stageName: 'Fortaleza do Deserto',
    environment: 'castle',
    worldTheme: 'desert',
    isBossStage: true,
    hasSecretGoal: false,
    bossKey: 'boss_w6_sphinx',
    parTimeSeconds: 130,
  },

  // MUNDO 7 — VULCÃO DE MAGMA
  {
    index: 24,
    worldNumber: 7,
    stageNumber: 1,
    stageLabel: '7-1',
    stageName: 'Montanhas Vulcânicas',
    environment: 'lava',
    worldTheme: 'lava',
    isBossStage: false,
    hasSecretGoal: false,
    parTimeSeconds: 135,
  },
  {
    index: 25,
    worldNumber: 7,
    stageNumber: 2,
    stageLabel: '7-2',
    stageName: 'Rio de Lava',
    environment: 'lava',
    worldTheme: 'lava',
    isBossStage: false,
    hasSecretGoal: false,
    parTimeSeconds: 135,
  },
  {
    index: 26,
    worldNumber: 7,
    stageNumber: 3,
    stageLabel: '7-3',
    stageName: 'Fábrica de Armadilhas',
    environment: 'lava',
    worldTheme: 'lava',
    isBossStage: false,
    hasSecretGoal: true,
    parTimeSeconds: 130,
  },
  {
    index: 27,
    worldNumber: 7,
    stageNumber: 4,
    stageLabel: '7-4',
    stageName: 'Castelo do Vulcão',
    environment: 'castle',
    worldTheme: 'lava',
    isBossStage: true,
    hasSecretGoal: false,
    bossKey: 'boss_w7_engineer',
    parTimeSeconds: 125,
  },

  // MUNDO 8 — CASTELO DAS SOMBRAS
  {
    index: 28,
    worldNumber: 8,
    stageNumber: 1,
    stageLabel: '8-1',
    stageName: 'Floresta Sombria',
    environment: 'underground',
    worldTheme: 'castle',
    isBossStage: false,
    hasSecretGoal: false,
    parTimeSeconds: 130,
  },
  {
    index: 29,
    worldNumber: 8,
    stageNumber: 2,
    stageLabel: '8-2',
    stageName: 'Torres das Ilusões',
    environment: 'castle',
    worldTheme: 'castle',
    isBossStage: false,
    hasSecretGoal: true,
    parTimeSeconds: 130,
  },
  {
    index: 30,
    worldNumber: 8,
    stageNumber: 3,
    stageLabel: '8-3',
    stageName: 'Corredor das Armadilhas',
    environment: 'castle',
    worldTheme: 'castle',
    isBossStage: false,
    hasSecretGoal: false,
    parTimeSeconds: 125,
  },
  {
    index: 31,
    worldNumber: 8,
    stageNumber: 4,
    stageLabel: '8-4',
    stageName: 'Castelo do Chefe Supremo',
    environment: 'castle',
    worldTheme: 'castle',
    isBossStage: true,
    hasSecretGoal: false,
    bossKey: 'boss_w8_umbra',
    parTimeSeconds: 120,
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_step',
    title: 'Primeiro Passo',
    description: 'Conclua sua primeira fase na campanha.',
  },
  {
    id: 'secret_finder',
    title: 'Explorador de Segredos',
    description: 'Descubra uma passagem secreta, bloco oculto ou saída secreta.',
  },
  {
    id: 'world_1_clear',
    title: 'Guardião do Reino Verde',
    description: 'Derrote o Guardião de Magma e conclua o Mundo 1.',
  },
  {
    id: 'world_2_clear',
    title: 'Herói da Floresta',
    description: 'Derrote o Guardião das Raízes e conclua o Mundo 2.',
  },
  {
    id: 'world_3_clear',
    title: 'Mestre das Cavernas',
    description: 'Derrote o Titã de Cristal e conclua o Mundo 3.',
  },
  {
    id: 'world_4_clear',
    title: 'Conquistador Glacial',
    description: 'Derrote o Yeti Guardião e conclua o Mundo 4.',
  },
  {
    id: 'world_5_clear',
    title: 'Senhor dos Mares',
    description: 'Derrote o Leviatã das Profundezas e conclua o Mundo 5.',
  },
  {
    id: 'world_6_clear',
    title: 'Desbravador das Dunas',
    description: 'Derrote a Esfinge Mecânica e conclua o Mundo 6.',
  },
  {
    id: 'world_7_clear',
    title: 'Domador do Vulcão',
    description: 'Derrote o Engenheiro Vulcânico e conclua o Mundo 7.',
  },
  {
    id: 'campaign_champion',
    title: 'Campeão de Super Aventura',
    description: 'Derrote o Senhor Umbra e complete todos os 8 mundos.',
  },
  {
    id: 'star_collector',
    title: 'Caçador de Estrelas',
    description: 'Acumule pelo menos 24 estrelas pela campanha.',
  },
  {
    id: 'perfect_stage',
    title: 'Perfeição Clássica',
    description: 'Conclua qualquer fase sem sofrer dano.',
  },
];

export function getStageMeta(index: number): StageMeta {
  const clamped = Math.max(0, Math.min(STAGE_META.length - 1, index));
  return STAGE_META[clamped];
}

export function getStagesByWorld(worldNumber: number): StageMeta[] {
  return STAGE_META.filter((s) => s.worldNumber === worldNumber);
}

export function getWorldMeta(worldNumber: number): WorldMeta {
  return (
    WORLDS.find((w) => w.worldNumber === worldNumber) ?? WORLDS[0]
  );
}

export function isWorldUnlocked(
  worldNumber: number,
  unlockedLevel: number,
  unlockedWorlds: number[]
): boolean {
  if (worldNumber <= 1) return true;
  if (unlockedWorlds.includes(worldNumber)) return true;
  const firstStageIndexOfWorld = (worldNumber - 1) * 4;
  return unlockedLevel >= firstStageIndexOfWorld;
}
