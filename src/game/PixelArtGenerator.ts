import Phaser from 'phaser';

type Palette = Record<string, string>;

function drawPixelGrid(
  ctx: CanvasRenderingContext2D,
  grid: string[],
  palette: Palette,
  offsetX = 0,
  offsetY = 0,
  scale = 2
): void {
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(offsetX + x * scale, offsetY + y * scale, scale, scale);
    }
  }
}

function createCanvasTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void
): void {
  if (scene.textures.exists(key)) return;
  const canvasTex = scene.textures.createCanvas(key, width, height);
  if (!canvasTex) return;
  const ctx = canvasTex.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  canvasTex.refresh();
  canvasTex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

function createSpriteSheetFromCanvas(
  scene: Phaser.Scene,
  key: string,
  frameWidth: number,
  frameHeight: number,
  frameCount: number,
  drawFrame: (ctx: CanvasRenderingContext2D, frameIndex: number, offsetX: number) => void
): void {
  if (scene.textures.exists(key)) return;
  const totalWidth = frameWidth * frameCount;
  const canvas = document.createElement('canvas');
  canvas.width = totalWidth;
  canvas.height = frameHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;

  for (let i = 0; i < frameCount; i++) {
    drawFrame(ctx, i, i * frameWidth);
  }

  scene.textures.addSpriteSheet(
    key,
    canvas as unknown as HTMLImageElement,
    {
      frameWidth,
      frameHeight,
    }
  );
  scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
}

export class PixelArtGenerator {
  public static generateAll(
    scene: Phaser.Scene,
    worldNumber = 1,
    bossKey?: string
  ): void {
    this.generatePlayer(scene);
    this.generateEnemies(scene);
    this.generateProjectiles(scene);
    this.generateCollectibles(scene);
    this.generateTiles(scene);
    this.generatePipes(scene);
    this.generateScenery(scene);
    this.generateParticles(scene);
    this.generateRegionAssets(scene, worldNumber, bossKey);
  }

  public static generateRegionAssets(
    scene: Phaser.Scene,
    worldNumber: number,
    bossKey?: string
  ): void {
    this.generateWorldParallax(scene, worldNumber);
    if (bossKey) {
      this.generateBossByKey(scene, bossKey);
    }
  }

  public static releaseUnusedRegionAssets(
    scene: Phaser.Scene,
    activeWorldNumber: number,
    activeBossKey?: string
  ): void {
    const allBossKeys = [
      'boss_w1_magma',
      'boss_w2_roots',
      'boss_w3_crystal',
      'boss_w4_yeti',
      'boss_w5_leviathan',
      'boss_w6_sphinx',
      'boss_w7_engineer',
      'boss_w8_umbra',
    ];
    for (const bKey of allBossKeys) {
      if (bKey === activeBossKey) continue;
      const animKey = `${bKey}_walk`;
      if (scene.anims.exists(animKey)) {
        scene.anims.remove(animKey);
      }
      if (scene.textures.exists(bKey)) {
        scene.textures.remove(bKey);
      }
    }

    for (let w = 1; w <= 8; w++) {
      if (w === activeWorldNumber) continue;
      const farKey = `bg_far_w${w}`;
      const nearKey = `bg_near_w${w}`;
      if (scene.textures.exists(farKey)) scene.textures.remove(farKey);
      if (scene.textures.exists(nearKey)) scene.textures.remove(nearKey);
    }
  }

  private static generatePlayer(scene: Phaser.Scene): void {
    const basePalette: Palette = {
      O: '#171324',
      C: '#10b981',
      c: '#047857',
      Y: '#fbbf24',
      S: '#fcd5b5',
      s: '#e5a97f',
      E: '#1e1b4b',
      R: '#ef4444',
      r: '#b91c1c',
      T: '#2563eb',
      t: '#1d4ed8',
      B: '#92400e',
      b: '#5c2808',
      W: '#ffffff',
    };

    const formPalettes: Record<string, Palette> = {
      player: basePalette,
      player_fire: {
        ...basePalette,
        C: '#f97316',
        c: '#c2410c',
        T: '#fef3c7',
        t: '#fde68a',
        R: '#dc2626',
        r: '#991b1b',
      },
      player_ice: {
        ...basePalette,
        C: '#38bdf8',
        c: '#0284c7',
        T: '#e0f2fe',
        t: '#bae6fd',
        R: '#1d4ed8',
        r: '#1e3a8a',
      },
      player_speed: {
        ...basePalette,
        C: '#a3e635',
        c: '#65a30d',
        T: '#10b981',
        t: '#047857',
        R: '#facc15',
        r: '#ca8a04',
      },
    };

    const idle1 = [
      '.....OOOOOO.....',
      '....OCCCCCCOO...',
      '...OCCYCCCCCCO..',
      '...OCCCCCCCCcO..',
      '...OSSSSSSSSsO..',
      '..OOSSSEWSSSEO..',
      '..OSSSSEWSSSEO..',
      '...OSSSSSSSSO...',
      '...ORRRRRRRRO...',
      '..OBOTTTTTTrO...',
      '..OBOTTTTTTTO...',
      '..ObotTTTTTSO...',
      '...OOTYTTTTTO...',
      '....OBB..BBO....',
      '....OBb..BbO....',
      '....OOO..OOO....',
    ];

    const idle2 = [
      '................',
      '.....OOOOOO.....',
      '....OCCCCCCOO...',
      '...OCCYCCCCCCO..',
      '...OCCCCCCCCcO..',
      '...OSSSSSSSSsO..',
      '..OOSSSEWSSSEO..',
      '..OSSSSEWSSSEO..',
      '...OSSSSSSSSO...',
      '...ORRRRRRRRO...',
      '..OBOTTTTTTrO...',
      '..OBOTTTTTTTO...',
      '..OboTYTTTTsO...',
      '....OBB..BBO....',
      '....OBb..BbO....',
      '....OOO..OOO....',
    ];

    const walk1 = [
      '.....OOOOOO.....',
      '....OCCCCCCOO...',
      '...OCCYCCCCCCO..',
      '...OCCCCCCCCcO..',
      '...OSSSSSSSSsO..',
      '..OOSSSEWSSSEO..',
      '..OSSSSEWSSSEO..',
      '...OSSSSSSSSO...',
      '..rORRRRRRRRO...',
      '..OBOTTTTTTrO...',
      '..OBOTTTTTTSO...',
      '...OOtTYTTTTO...',
      '....OOBB..BBO...',
      '...OBBO....BbO..',
      '...OOO.....OOO..',
      '................',
    ];

    const walk2 = [
      '................',
      '.....OOOOOO.....',
      '....OCCCCCCOO...',
      '...OCCYCCCCCCO..',
      '...OCCCCCCCCcO..',
      '...OSSSSSSSSsO..',
      '..OOSSSEWSSSEO..',
      '..OSSSSEWSSSEO..',
      '...OSSSSSSSSO...',
      '..rORRRRRRRRO...',
      '..OBOTTTTTTrO...',
      '..OBOTTTTTTSO...',
      '...OOTYTTTTTO...',
      '....OBBBBO......',
      '.....OBbO.......',
      '.....OOOO.......',
    ];

    const walk3 = [
      '.....OOOOOO.....',
      '....OCCCCCCOO...',
      '...OCCYCCCCCCO..',
      '...OCCCCCCCCcO..',
      '...OSSSSSSSSsO..',
      '..OOSSSEWSSSEO..',
      '..OSSSSEWSSSEO..',
      '...OSSSSSSSSO...',
      '..rORRRRRRRRO...',
      '..OBOTTTTTTrO...',
      '...OOTTTTTTTO...',
      '...OSTTYTTTTsO..',
      '....OBB.BBBO....',
      '...OBbO..OBBO...',
      '...OOO....OOO...',
      '................',
    ];

    const walk4 = walk2;

    const run1 = [
      '......OOOOOO....',
      '.....OCCCCCCOO..',
      '....OCCYCCCCCCO.',
      '....OCCCCCCCCcO.',
      '....OSSSSSSSSsO.',
      '...OOSSSEWSSSEO.',
      '...OSSSSEWSSSEO.',
      '.rr.OSSSSSSSSO..',
      'ORrRORRRRRRRRO..',
      '.O.OBOTTTTTTrO..',
      '...OBOTTTTTTSO..',
      '....OOTYTTTTTO..',
      '...OBBO...OBBO..',
      '..OBbO.....OBbO.',
      '..OOO.......OOO.',
      '................',
    ];

    const run2 = [
      '................',
      '......OOOOOO....',
      '.....OCCCCCCOO..',
      '....OCCYCCCCCCO.',
      '....OCCCCCCCCcO.',
      '....OSSSSSSSSsO.',
      '...OOSSSEWSSSEO.',
      '...OSSSSEWSSSEO.',
      'rr.rOSSSSSSSSO..',
      'ORRrORRRRRRRRO..',
      '...OBOTTTTTTrO..',
      '...OOtTYTTTTTO..',
      '....OOBBBBBO....',
      '.....OBBObO.....',
      '.....OOOOO......',
      '................',
    ];

    const jump = [
      '.....OOOOOO..OO.',
      '....OCCCCCCOOSSO',
      '...OCCYCCCCCCSSO',
      '...OCCCCCCCCcTO.',
      '...OSSSSSSSSsO..',
      '..OOSSSEWSSSEO..',
      '..OSSSSEWSSSEO..',
      '...OSSSSSSSSO...',
      '..OORRRRRRRRO...',
      '.OrOTTTTTTTrO...',
      '.OrOTYTTTTTTO...',
      '..O.OBB..BBO....',
      '....OBbO.OBbO...',
      '....OOO...OOO...',
      '................',
      '................',
    ];

    const fall = [
      '..rO.OOOOOO.....',
      '.OrOOCCCCCCOO...',
      '.O.OCCYCCCCCCO..',
      '...OCCCCCCCCcO..',
      '..OOSSSSSSSSsO..',
      '.OSSSSEWSSSEO...',
      '.OSSSSSEWSSSEO..',
      '..OOSSSSSSSSO...',
      '...ORRRRRRRRO...',
      '..OBOTTTTTTrOO..',
      '.OBOOTTTTTTTOsO.',
      '..O.OTYTTTTTO.O.',
      '....OBB..BBO....',
      '....OBb..BbO....',
      '....OOO..OOO....',
      '................',
    ];

    const hurt = [
      '.....OOOOOO.....',
      '....OCCCCCCOO...',
      '...OCCYCCCCCCO..',
      '...OCCCCCCCCcO..',
      '...OSSSSSSSSsO..',
      '..OOWWESSWWESO..',
      '..OOWWESSWWESO..',
      '...OSSOOOOSSO...',
      '...ORRRRRRRRO...',
      '..OBOTTTTTTrO...',
      '.OSBOTTTTTTTSO..',
      '..O.OTYTTTTTO...',
      '....OBB..BBO....',
      '...OBbO..OBbO...',
      '...OOO....OOO...',
      '................',
    ];

    // Frame 11: Skid (braking leaning back with heels digging)
    const skid = [
      '....OOOOOO......',
      '...OCCCCCCOO....',
      '..OCCYCCCCCCO...',
      '..OCCCCCCCCcO...',
      '..OSSSSSSSSsO...',
      '.OOSSSEWSSSEO...',
      '.OSSSSEWSSSEO...',
      '..OSSSSSSSSO....',
      '..ORRRRRRRROrr..',
      '.OBOTTTTTTrOrO..',
      '.OBOTTTTTTSO.O..',
      '..OOTYTTTTTO....',
      '...OBB..OBBO....',
      '..OBbO..OBbO....',
      '..OOO....OOO....',
      '................',
    ];

    const frames = [
      idle1,
      idle2,
      walk1,
      walk2,
      walk3,
      walk4,
      run1,
      run2,
      jump,
      fall,
      hurt,
      skid,
    ];

    Object.entries(formPalettes).forEach(([sheetKey, pal]) => {
      createSpriteSheetFromCanvas(
        scene,
        sheetKey,
        32,
        32,
        frames.length,
        (ctx, idx, ox) => {
          drawPixelGrid(ctx, frames[idx], pal, ox, 0, 2);
        }
      );

      const suffix = sheetKey === 'player' ? '' : `_${sheetKey.replace('player_', '')}`;
      if (!scene.anims.exists(`player_idle${suffix}`)) {
        scene.anims.create({
          key: `player_idle${suffix}`,
          frames: scene.anims.generateFrameNumbers(sheetKey, { start: 0, end: 1 }),
          frameRate: 3,
          repeat: -1,
        });
        scene.anims.create({
          key: `player_walk${suffix}`,
          frames: scene.anims.generateFrameNumbers(sheetKey, { start: 2, end: 5 }),
          frameRate: 9,
          repeat: -1,
        });
        scene.anims.create({
          key: `player_run${suffix}`,
          frames: scene.anims.generateFrameNumbers(sheetKey, { start: 6, end: 7 }),
          frameRate: 14,
          repeat: -1,
        });
        scene.anims.create({
          key: `player_jump${suffix}`,
          frames: [{ key: sheetKey, frame: 8 }],
          frameRate: 1,
        });
        scene.anims.create({
          key: `player_fall${suffix}`,
          frames: [{ key: sheetKey, frame: 9 }],
          frameRate: 1,
        });
        scene.anims.create({
          key: `player_hurt${suffix}`,
          frames: [{ key: sheetKey, frame: 10 }],
          frameRate: 1,
        });
        scene.anims.create({
          key: `player_skid${suffix}`,
          frames: [{ key: sheetKey, frame: 11 }],
          frameRate: 1,
        });
      }
    });
  }

  private static generateEnemies(scene: Phaser.Scene): void {
    // 1. Esporinho (Terrestre Patrulha)
    const p1: Palette = {
      O: '#1a1224', R: '#e11d48', r: '#9f1239', W: '#fff1f2',
      C: '#fde68a', c: '#d97706', E: '#1e1b4b', B: '#78350f',
    };
    const esp1 = [
      '................', '....OOOOOOOO....', '..OORRRRRRRROO..', '.ORRWWRRRRWWRRO.',
      '.ORRWWRRRRWWRRO.', 'ORRRRRRRRRRRRRRO', 'ORrRRRRWWWRRRrRO', '.OOrrrrrrrrrrOO.',
      '...OCCCCCCCCO...', '..OCCOCCCCOCCO..', '..OCCECCCCECCO..', '..OCCCCCCCCCCO..',
      '...OCCCCCCCCO...', '..OBBO....OBBO..', '..OOOO....OOOO..', '................',
    ];
    const esp2 = [
      '................', '....OOOOOOOO....', '..OORRRRRRRROO..', '.ORRWWRRRRWWRRO.',
      '.ORRWWRRRRWWRRO.', 'ORRRRRRRRRRRRRRO', 'ORrRRRRWWWRRRrRO', '.OOrrrrrrrrrrOO.',
      '...OCCCCCCCCO...', '..OCCOCCCCOCCO..', '..OCCECCCCECCO..', '..OCCCCCCCCCCO..',
      '...OCCCCCCCCO...', '....OBBOOBBO....', '....OOOOOOOO....', '................',
    ];
    const espSquash = [
      '................', '................', '................', '................',
      '................', '................', '................', '................',
      '................', '..OOOOOOOOOOOO..', '.ORRWWRRRRWWRRO.', 'ORrrrrrrrrrrrrRO',
      'OCCCCCCCCCCCCCCO', '.OOBBOOOOOOBBOO.', '..OOOOOOOOOOOO..', '................',
    ];
    createSpriteSheetFromCanvas(scene, 'enemy_esporinho', 32, 32, 3, (ctx, i, ox) => {
      drawPixelGrid(ctx, [esp1, esp2, espSquash][i], p1, ox, 0, 2);
    });
    if (!scene.anims.exists('esporinho_walk')) {
      scene.anims.create({ key: 'esporinho_walk', frames: scene.anims.generateFrameNumbers('enemy_esporinho', { start: 0, end: 1 }), frameRate: 6, repeat: -1 });
    }

    // 2. Cascudo (Terrestre Blindado)
    const p2: Palette = {
      O: '#141229', V: '#6366f1', v: '#4338ca', L: '#cbd5e1',
      Y: '#facc15', T: '#14b8a6', E: '#ffffff',
    };
    const cas1 = [
      '................', '.....OOOOOO.....', '...OOVLLLLVOO...', '..OVVLVVVVVVVO..',
      '.OVVVVLLLLVVVVO.', '.OVvVVVTTVVVvVO.', 'OOVvvvvvvvvvvVOO', 'OYOVVEEVVEEVVOYO',
      'OOOVVVVVVVVVVOOO', '..OTTTTTTTTTTO..', '...OOOOOOOOOO...', '..OO..OO..OO..O.',
      '.OO...OO...OO...', '................', '................', '................',
    ];
    const cas2 = [
      '................', '.....OOOOOO.....', '...OOVLLLLVOO...', '..OVVLVVVVVVVO..',
      '.OVVVVLLLLVVVVO.', '.OVvVVVTTVVVvVO.', 'OOVvvvvvvvvvvVOO', 'OYOVVEEVVEEVVOYO',
      'OOOVVVVVVVVVVOOO', '..OTTTTTTTTTTO..', '...OOOOOOOOOO...', '...OO..OO..OO...',
      '....OO..OO..OO..', '................', '................', '................',
    ];
    const casSquash = [
      '................', '................', '................', '................',
      '................', '................', '................', '................',
      '...OOOOOOOOOO...', '..OVVLLLLLLVVO..', '.OVVVVVTTVVVVVO.', 'OOVvvvvvvvvvvVOO',
      '.OTTTTTTTTTTTTO.', '..OOOOOOOOOOOO..', '................', '................',
    ];
    createSpriteSheetFromCanvas(scene, 'enemy_cascudo', 32, 32, 3, (ctx, i, ox) => {
      drawPixelGrid(ctx, [cas1, cas2, casSquash][i], p2, ox, 0, 2);
    });
    if (!scene.anims.exists('cascudo_walk')) {
      scene.anims.create({ key: 'cascudo_walk', frames: scene.anims.generateFrameNumbers('enemy_cascudo', { start: 0, end: 1 }), frameRate: 8, repeat: -1 });
    }

    // 3. Vespão (Voador)
    const p3: Palette = { O: '#171324', W: '#e0f2fe', Y: '#facc15', D: '#ca8a04', E: '#ef4444' };
    const ves1 = [
      '..OOOO....OOOO..', '.OWWWWOOOOOWWWO.', '.OWWWWO..OWWWWO.', '..OOOOYYYYOOOO..',
      '....OYYYYYYO....', '...OYYEOOYEYO...', '..OYYYYYYYYYYO..', '..OODDDDDDDDOO..',
      '...OYYYYYYYYO...', '....ODDDDDDO....', '.....OYYYYO.....', '......OOOO......',
      '.......OO.......', '................', '................', '................',
    ];
    const ves2 = [
      '................', '................', '..OOOO....OOOO..', '.OWWWWO..OWWWWO.',
      '..OOOOYYYYOOOO..', '....OYYYYYYO....', '...OYYEOOYEYO...', '..OYYYYYYYYYYO..',
      '..OODDDDDDDDOO..', '...OYYYYYYYYO...', '....ODDDDDDO....', '.....OYYYYO.....',
      '......OOOO......', '.......OO.......', '................', '................',
    ];
    createSpriteSheetFromCanvas(scene, 'enemy_vespao', 32, 32, 3, (ctx, i, ox) => {
      drawPixelGrid(ctx, [ves1, ves2, ves2][i], p3, ox, 0, 2);
    });
    if (!scene.anims.exists('vespao_fly')) {
      scene.anims.create({ key: 'vespao_fly', frames: scene.anims.generateFrameNumbers('enemy_vespao', { start: 0, end: 1 }), frameRate: 12, repeat: -1 });
    }

    // 4. Saltitão (Inimigo que salta - sapo mecânico/bosque)
    const p4: Palette = { O: '#171324', G: '#22c55e', g: '#15803d', Y: '#fef08a', E: '#dc2626' };
    const sal1 = [
      '................', '................', '....OOO..OOO....', '...OGYO..OYGO...',
      '..OGGGGGGGGGGO..', '..OGGGGGGGGGGO..', '..OggYYYYYYggO..', '..OGGGGGGGGGGO..',
      '.OOGGggggggGGOO.', '.OGG.OOOOOO.GGO.', '.OO..........OO.', '................',
      '................', '................', '................', '................',
    ];
    const sal2 = [
      '....OOO..OOO....', '...OGYO..OYGO...', '..OGGGGGGGGGGO..', '..OGGGGGGGGGGO..',
      '..OggYYYYYYggO..', '..OGGGGGGGGGGO..', '..OGGggggggGGO..', '...O.OOOOOO.O...',
      '..OGG......GGO..', '..OO........OO..', '................', '................',
      '................', '................', '................', '................',
    ];
    createSpriteSheetFromCanvas(scene, 'enemy_saltitao', 32, 32, 3, (ctx, i, ox) => {
      drawPixelGrid(ctx, [sal1, sal2, sal1][i], p4, ox, 0, 2);
    });
    if (!scene.anims.exists('saltitao_idle')) {
      scene.anims.create({ key: 'saltitao_idle', frames: scene.anims.generateFrameNumbers('enemy_saltitao', { start: 0, end: 1 }), frameRate: 4, repeat: -1 });
    }

    // 5. Sombra Perseguidora (Chaser)
    const p5: Palette = { O: '#09090b', P: '#7e22ce', p: '#581c87', R: '#f43f5e', W: '#fef08a' };
    const som1 = [
      '....OOOOOOOO....', '..OOPPPPPPPPOO..', '.OPPPPPPPPPPPPO.', '.OPPPWWPPWWPPPO.',
      '.OPPRROPPORRPPO.', 'OPPPPPPPPPPPPPPO', 'OPpPPPPPPPPPPpPO', 'OPpPPpPPPPpPPpPO',
      'OOpOOppOOppOOpOO', '.O..O..OO..O..O.', '................', '................',
      '................', '................', '................', '................',
    ];
    const som2 = [
      '....OOOOOOOO....', '..OOPPPPPPPPOO..', '.OPPPPPPPPPPPPO.', '.OPPPWWPPWWPPPO.',
      '.OPPRROPPORRPPO.', 'OPPPPPPPPPPPPPPO', 'OPpPPPPPPPPPPpPO', '.OpPPpPPPPpPPpO.',
      '.OO.OOpOOppO.OO.', '.....O....O.....', '................', '................',
      '................', '................', '................', '................',
    ];
    createSpriteSheetFromCanvas(scene, 'enemy_sombra', 32, 32, 3, (ctx, i, ox) => {
      drawPixelGrid(ctx, [som1, som2, som1][i], p5, ox, 0, 2);
    });
    if (!scene.anims.exists('sombra_move')) {
      scene.anims.create({ key: 'sombra_move', frames: scene.anims.generateFrameNumbers('enemy_sombra', { start: 0, end: 1 }), frameRate: 7, repeat: -1 });
    }

    // 6. Torreta Brasa (Dispara projéteis)
    const p6: Palette = { O: '#1c1917', M: '#57534e', m: '#292524', R: '#f97316', Y: '#facc15' };
    const tor1 = [
      '................', '....OOOOOOOO....', '...OMMMMMMMMO...', '..OMMMMMMMMMMO..',
      '.OORRRRRRMMMMO..', 'OORYYYYYYMMMMO..', '.OORRRRRRMMMMO..', '..OMMMmmmMMMMO..',
      '...OMMMMMMMMO...', '..OmmmmmmmmmmO..', '..OmmmmmmmmmmO..', '..OOOOOOOOOOOO..',
      '................', '................', '................', '................',
    ];
    createSpriteSheetFromCanvas(scene, 'enemy_torreta', 32, 32, 3, (ctx, _i, ox) => {
      drawPixelGrid(ctx, tor1, p6, ox, 0, 2);
    });

    // 7. Peixe-Espinho (Aquático)
    const p7: Palette = { O: '#082f49', B: '#0ea5e9', b: '#0369a1', Y: '#fde047', W: '#ffffff', R: '#fb7185' };
    const pei1 = [
      '................', '......OOOO......', '....OOBBBBOO....', '...OBBBBBBBBO...',
      '..OBBWOBBBBBBO..', '.OBBBWBBBBBBBROO', 'OOBBBBBBBBBBBRO.', 'OOBBYYYYYBBBBRRO',
      '.OOBBBBBBBBBBROO', '..OOBBBBBBBBOO..', '....OOBBBBOO....', '......OOOO......',
      '................', '................', '................', '................',
    ];
    const pei2 = [
      '................', '......OOOO......', '....OOBBBBOO....', '...OBBBBBBBBO...',
      '..OBBWOBBBBBBO..', '.OBBBWBBBBBBBBO.', 'OOBBBBBBBBBBBBRO', 'OOBBYYYYYBBBBBRO',
      '.OOBBBBBBBBBBBRO', '..OOBBBBBBBBOO..', '....OOBBBBOO....', '......OOOO......',
      '................', '................', '................', '................',
    ];
    createSpriteSheetFromCanvas(scene, 'enemy_peixe', 32, 32, 3, (ctx, i, ox) => {
      drawPixelGrid(ctx, [pei1, pei2, pei1][i], p7, ox, 0, 2);
    });
    if (!scene.anims.exists('peixe_swim')) {
      scene.anims.create({ key: 'peixe_swim', frames: scene.anims.generateFrameNumbers('enemy_peixe', { start: 0, end: 1 }), frameRate: 6, repeat: -1 });
    }

    // 8. Carapaça (Se esconde na carapaça!)
    const p8: Palette = { O: '#171324', G: '#10b981', g: '#047857', Y: '#fef08a', S: '#fde68a', E: '#1e1b4b' };
    const car1 = [
      '................', '.....OOOOOO.....', '...OOGGGGGGOO...', '..OGGYGGGGYGGO..',
      '.OGGGGGGGGGGGGO.', '.OggGGGGGGGGggO.', 'OOSSEGGGGGGGGggO', 'OOSSGGGGGGGGGGgO',
      '.OOYYYYYYYYYYOO.', '..OBBO....OBBO..', '..OOOO....OOOO..', '................',
      '................', '................', '................', '................',
    ];
    const car2 = [
      '................', '.....OOOOOO.....', '...OOGGGGGGOO...', '..OGGYGGGGYGGO..',
      '.OGGGGGGGGGGGGO.', '.OggGGGGGGGGggO.', 'OOSSEGGGGGGGGggO', 'OOSSGGGGGGGGGGgO',
      '.OOYYYYYYYYYYOO.', '....OBBOOBBO....', '....OOOOOOOO....', '................',
      '................', '................', '................', '................',
    ];
    // Frame 2: Hidden inside shell!
    const carShell = [
      '................', '................', '................', '.....OOOOOO.....',
      '...OOGGGGGGOO...', '..OGGYGGGGYGGO..', '.OGGGGGGGGGGGGO.', '.OggGGGGGGGGggO.',
      '.OOYYYYYYYYYYOO.', '..OOOOOOOOOOOO..', '................', '................',
      '................', '................', '................', '................',
    ];
    createSpriteSheetFromCanvas(scene, 'enemy_carapaca', 32, 32, 3, (ctx, i, ox) => {
      drawPixelGrid(ctx, [car1, car2, carShell][i], p8, ox, 0, 2);
    });
    if (!scene.anims.exists('carapaca_walk')) {
      scene.anims.create({ key: 'carapaca_walk', frames: scene.anims.generateFrameNumbers('enemy_carapaca', { start: 0, end: 1 }), frameRate: 6, repeat: -1 });
    }

    // Pipe Carnivorous Plant (Planta-Mordida)
    const pPlant: Palette = { O: '#171324', R: '#e11d48', W: '#ffffff', G: '#22c55e', g: '#15803d' };
    const plant1 = [
      '..OOOO....OOOO..', '.ORRRRO..ORRRRO.', 'ORRWWRROORRWWRRO', 'ORRRRRRRRRRRRRRO',
      '.ORRWWRRRRWWWRRO', '..ORRRRRRRRRRRO.', '...OOOOOOOOOO...', '.....OGGGGO.....',
      '....OGGggGGO....', '.....OGGGGO.....', '.....OGggGO.....', '.....OGGGGO.....',
      '......OOOO......', '................', '................', '................',
    ];
    createCanvasTexture(scene, 'enemy_planta', 32, 32, (ctx) => {
      drawPixelGrid(ctx, plant1, pPlant, 0, 0, 2);
    });
  }

  private static generateBossByKey(scene: Phaser.Scene, bossKey: string): void {
    const specs: Record<
      string,
      {
        outline: string;
        armor: string;
        dark: string;
        light: string;
        eye: string;
        core: string;
        accent: string;
        aquatic?: boolean;
      }
    > = {
      boss_w1_magma: {
        outline: '#09090b',
        armor: '#44403c',
        dark: '#292524',
        light: '#78716c',
        eye: '#ef4444',
        core: '#f97316',
        accent: '#facc15',
      },
      boss_w2_roots: {
        outline: '#052e16',
        armor: '#78350f',
        dark: '#451a03',
        light: '#16a34a',
        eye: '#fef08a',
        core: '#22c55e',
        accent: '#4ade80',
      },
      boss_w3_crystal: {
        outline: '#1e1b4b',
        armor: '#4f46e5',
        dark: '#312e81',
        light: '#a5b4fc',
        eye: '#f472b6',
        core: '#38bdf8',
        accent: '#e879f9',
      },
      boss_w4_yeti: {
        outline: '#082f49',
        armor: '#e0f2fe',
        dark: '#7dd3fc',
        light: '#ffffff',
        eye: '#0284c7',
        core: '#38bdf8',
        accent: '#bae6fd',
      },
      boss_w5_leviathan: {
        outline: '#082f49',
        armor: '#0284c7',
        dark: '#0369a1',
        light: '#38bdf8',
        eye: '#fde047',
        core: '#2dd4bf',
        accent: '#facc15',
        aquatic: true,
      },
      boss_w6_sphinx: {
        outline: '#451a03',
        armor: '#d97706',
        dark: '#92400e',
        light: '#fde68a',
        eye: '#14b8a6',
        core: '#2dd4bf',
        accent: '#facc15',
      },
      boss_w7_engineer: {
        outline: '#18181b',
        armor: '#64748b',
        dark: '#334155',
        light: '#cbd5e1',
        eye: '#f97316',
        core: '#ef4444',
        accent: '#fde047',
      },
      boss_w8_umbra: {
        outline: '#020617',
        armor: '#3b0764',
        dark: '#1e1b4b',
        light: '#a855f7',
        eye: '#f43f5e',
        core: '#e11d48',
        accent: '#fde047',
      },
    };

    const s = specs[bossKey] ?? specs.boss_w1_magma;

    const drawBossFrame = (
      ctx: CanvasRenderingContext2D,
      ox: number,
      step: number,
      flash: boolean
    ) => {
      const armor = flash ? '#fef08a' : s.armor;
      const dark = flash ? '#f97316' : s.dark;
      const core = flash ? '#ffffff' : s.core;

      if (s.aquatic) {
        // Leviathan sea dragon silhouette
        ctx.fillStyle = s.outline;
        ctx.fillRect(ox + 8, 10, 48, 38);
        ctx.fillStyle = armor;
        ctx.fillRect(ox + 12, 14, 40, 30);
        // Dorsal Trident Crest
        ctx.fillStyle = s.accent;
        ctx.fillRect(ox + 22, 4, 6, 12);
        ctx.fillRect(ox + 32, 2, 6, 14);
        ctx.fillRect(ox + 42, 6, 6, 10);
        // Eyes
        ctx.fillStyle = s.eye;
        ctx.fillRect(ox + 16, 20, 8, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox + 18, 21, 3, 3);
        // Glowing Aqua Core & Fins
        ctx.fillStyle = core;
        ctx.fillRect(ox + 26, 26, 16, 10);
        ctx.fillStyle = s.light;
        ctx.fillRect(ox + 48, 18 + step, 12, 18);
        ctx.fillRect(ox + 20, 44 - step, 14, 10);
        ctx.fillRect(ox + 38, 44 + step, 12, 10);
        return;
      }

      ctx.fillStyle = s.outline;
      ctx.fillRect(ox + 12, 6, 40, 48);
      // Horns / Crown / Crest
      ctx.fillStyle = s.accent;
      ctx.fillRect(ox + 10, 4, 8, 12);
      ctx.fillRect(ox + 46, 4, 8, 12);
      ctx.fillRect(ox + 26, 2, 12, 8);
      // Torso Armor
      ctx.fillStyle = armor;
      ctx.fillRect(ox + 16, 10, 32, 38);
      ctx.fillStyle = s.light;
      ctx.fillRect(ox + 16, 10, 32, 5);
      // Glowing Eyes
      ctx.fillStyle = s.eye;
      ctx.fillRect(ox + 20, 16, 8, 6);
      ctx.fillRect(ox + 36, 16, 8, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ox + 22, 18, 4, 2);
      ctx.fillRect(ox + 38, 18, 4, 2);
      // Core
      ctx.fillStyle = dark;
      ctx.fillRect(ox + 22, 26, 20, 16);
      ctx.fillStyle = core;
      ctx.fillRect(ox + 25, 29, 14, 10);
      ctx.fillStyle = s.accent;
      ctx.fillRect(ox + 28, 31, 8, 6);
      // Arms
      ctx.fillStyle = armor;
      ctx.fillRect(ox + 6, 20 + step, 10, 22);
      ctx.fillRect(ox + 48, 20 - step, 10, 22);
      // Legs
      ctx.fillStyle = dark;
      ctx.fillRect(ox + 16, 48, 12, 12 - step);
      ctx.fillRect(ox + 36, 48, 12, 12 + step);
    };

    createSpriteSheetFromCanvas(scene, bossKey, 64, 64, 3, (ctx, idx, ox) => {
      if (idx === 0) drawBossFrame(ctx, ox, 0, false);
      else if (idx === 1) drawBossFrame(ctx, ox, 3, false);
      else drawBossFrame(ctx, ox, 0, true);
    });

    const animKey = `${bossKey}_walk`;
    if (!scene.anims.exists(animKey)) {
      scene.anims.create({
        key: animKey,
        frames: scene.anims.generateFrameNumbers(bossKey, { start: 0, end: 1 }),
        frameRate: 5,
        repeat: -1,
      });
    }
  }

  private static generateProjectiles(scene: Phaser.Scene): void {
    createCanvasTexture(scene, 'proj_fire', 16, 16, (ctx) => {
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(5, 5, 6, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(6, 6, 3, 3);
    });

    createCanvasTexture(scene, 'proj_ice', 16, 16, (ctx) => {
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(5, 5, 6, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(7, 2, 2, 12);
      ctx.fillRect(2, 7, 12, 2);
    });

    createCanvasTexture(scene, 'proj_enemy', 16, 16, (ctx) => {
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(4, 4, 8, 8);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(6, 6, 4, 4);
    });
  }

  private static generateCollectibles(scene: Phaser.Scene): void {
    const cp: Palette = { O: '#451a03', Y: '#facc15', L: '#fef08a', D: '#d97706' };
    const coin0 = [
      '...OOOOOO...', '..OLLLLYYO..', '.OLLYYYYDDO.', '.OLYYLLYYDO.',
      'OLYYL..LYDDO', 'OLYYL..LYDDO', 'OLYYL..LYDDO', 'OLYYL..LYDDO',
      '.OLYYDDYYDO.', '.OYYDDDDDDO.', '..OYYYYDDO..', '...OOOOOO...',
    ];
    const coin1 = [
      '....OOOO....', '...OLLYDO...', '..OLYYDDDO..', '..OLYL.YDO..',
      '..OLYL.YDO..', '..OLYL.YDO..', '..OLYL.YDO..', '..OLYL.YDO..',
      '..OLYYDDDO..', '...OYYDDO...', '....OOOO....', '............',
    ];
    const coin2 = [
      '.....OO.....', '....OLLO....', '....OYYO....', '....OLLO....',
      '....OYYO....', '....OYYO....', '....OYYO....', '....OYYO....',
      '....ODDO....', '....ODDO....', '.....OO.....', '............',
    ];
    createSpriteSheetFromCanvas(scene, 'coin', 24, 24, 4, (ctx, idx, ox) => {
      drawPixelGrid(ctx, [coin0, coin1, coin2, coin1][idx], cp, ox, 0, 2);
    });
    if (!scene.anims.exists('coin_spin')) {
      scene.anims.create({
        key: 'coin_spin',
        frames: scene.anims.generateFrameNumbers('coin', { start: 0, end: 3 }),
        frameRate: 8,
        repeat: -1,
      });
    }

    // Special Blue Star Coin (24x24)
    const scp: Palette = { O: '#172554', Y: '#38bdf8', L: '#e0f2fe', D: '#2563eb' };
    createSpriteSheetFromCanvas(scene, 'coin_special', 24, 24, 4, (ctx, idx, ox) => {
      drawPixelGrid(ctx, [coin0, coin1, coin2, coin1][idx], scp, ox, 0, 2);
    });
    if (!scene.anims.exists('coin_special_spin')) {
      scene.anims.create({
        key: 'coin_special_spin',
        frames: scene.anims.generateFrameNumbers('coin_special', { start: 0, end: 3 }),
        frameRate: 8,
        repeat: -1,
      });
    }

    // Heart (+1 Vida)
    const hp: Palette = { O: '#450a0a', R: '#ef4444', L: '#fecaca', D: '#b91c1c' };
    const heartGrid = [
      '..OOO..OOO..', '.ORRLOORRRO.', 'ORLLRRRRRRDO', 'ORLRRRRRRRDO',
      'ORRRRRRRRRDO', 'ORRRRRRRRDDD', '.ORRRRRRRDO.', '..ORRRRRDO..',
      '...ORRRDO...', '....ORRDO...', '.....ODO....', '......O.....',
    ];
    createCanvasTexture(scene, 'heart_pickup', 24, 24, (ctx) => {
      drawPixelGrid(ctx, heartGrid, hp, 0, 0, 2);
    });

    // Growth Mushroom (Cogumelo do Bosque 28x28)
    const mp: Palette = { O: '#171324', R: '#f97316', W: '#fef3c7', C: '#fde68a', E: '#1e1b4b' };
    const mushGrid = [
      '....OOOOOO....', '..OORRRRRROO..', '.ORRWWRRRRWRO.', 'ORRRWWRRRRWWRO',
      'ORRRRRRRRRRRRO', 'ORWWRRRRRRWWRo', '.OOOOOOOOOOOO.', '...OCCCCCCCO..',
      '...OCEOOCECO..', '...OCCCCCCCO..', '...OCCCCCCCO..', '....OOOOOOO...',
    ];
    createCanvasTexture(scene, 'item_mushroom', 28, 24, (ctx) => {
      drawPixelGrid(ctx, mushGrid, { ...mp, o: '#171324' }, 0, 0, 2);
    });

    // Fire Flower (Flor Solar de Fogo 28x28)
    const fp: Palette = { O: '#171324', R: '#ef4444', Y: '#facc15', W: '#ffffff', G: '#22c55e' };
    const fireGrid = [
      '...OOOOOOOO...', '..ORRRRRRRRO..', '.ORRRYYYYRRRO.', '.ORRYWWWWYRRO.',
      '.ORRRYYYYRRRO.', '..ORRRRRRRRO..', '...OOOOOOOO...', '......OGGO....',
      '...OOGGGGGOO..', '..OGGGGGGGGGO.', '...OOOGGOOOO..', '......OOOO....',
    ];
    createCanvasTexture(scene, 'item_fire_flower', 28, 24, (ctx) => {
      drawPixelGrid(ctx, fireGrid, fp, 0, 0, 2);
    });

    // Ice Flower (Cristal Glacial de Gelo 28x28)
    const ip: Palette = { O: '#0f172a', B: '#38bdf8', L: '#e0f2fe', W: '#ffffff', G: '#14b8a6' };
    const iceGrid = [
      '...OOOOOOOO...', '..OBBBBBBBBO..', '.OBBBLLLLBBBO.', '.OBBLWWWWLBBO.',
      '.OBBBLLLLBBBO.', '..OBBBBBBBBO..', '...OOOOOOOO...', '......OGGO....',
      '...OOGGGGGOO..', '..OGGGGGGGGGO.', '...OOOGGOOOO..', '......OOOO....',
    ];
    createCanvasTexture(scene, 'item_ice_flower', 28, 24, (ctx) => {
      drawPixelGrid(ctx, iceGrid, ip, 0, 0, 2);
    });

    // Speed Feather (Pena de Velocidade 28x24)
    const sp: Palette = { O: '#171324', G: '#a3e635', g: '#10b981', Y: '#fef08a' };
    const speedGrid = [
      '.......OOOOO..', '.....OOGGGGGO.', '....OGGYYYYGO.', '...OGGGYYGGGO.',
      '..OGGggggGGGO.', '.OGGggggggOO..', '.OGGggggOO....', '..OOGGOO......',
      '..OGOO........', '.OO...........', '..............', '..............',
    ];
    createCanvasTexture(scene, 'item_speed_feather', 28, 24, (ctx) => {
      drawPixelGrid(ctx, speedGrid, sp, 0, 0, 2);
    });

    // Aurora Star (Estrela de Invulnerabilidade)
    const stp: Palette = { O: '#451a03', Y: '#facc15', L: '#fef9c3', E: '#1e1b4b' };
    const starGrid = [
      '......OO......', '.....OLLO.....', '....OYYYYO....', 'OOOOYYYYYYOOOO',
      'OLLLLYYYYYYYYO', '.OYYEYYYYEYYO.', '..OYYEYYEYYO..', '...OYYYYYYO...',
      '..OYYYYYYYYO..', '.OYYYO..OYYYO.', 'OYYO......OYYO', 'OOO........OOO',
    ];
    createCanvasTexture(scene, 'item_star', 28, 24, (ctx) => {
      drawPixelGrid(ctx, starGrid, stp, 0, 0, 2);
    });

    // Golden Clock (+45s Time Bonus)
    const clkGrid = [
      '...OOOOOO...', '..OYYYYYYO..', '.OYLLLLLLYO.', 'OYLLLOLLLLYO',
      'OYLLLOLLLLYO', 'OYLLLOOOLLYO', 'OYLLLLLLLYO.', '.OYLLLLLLYO.',
      '..OYYYYYYO..', '...OOOOOO...', '............', '............',
    ];
    createCanvasTexture(scene, 'item_clock', 24, 24, (ctx) => {
      drawPixelGrid(ctx, clkGrid, { O: '#1e1b4b', Y: '#f59e0b', L: '#fef3c7' }, 0, 0, 2);
    });

    // Secret Amulet (+1500 pts)
    const amuGrid = [
      '....OOOO....', '...OYOOYO...', '..OYOOOOYO..', '..OORRRROO..',
      '.OORLLRRRRO.', 'OORLWRRRRRRO', 'OORRRRRRRRRO', '.OORRRRRRRO.',
      '..OORRRROO..', '...OORROO...', '....OOOO....', '............',
    ];
    createCanvasTexture(scene, 'item_amulet', 24, 24, (ctx) => {
      drawPixelGrid(ctx, amuGrid, { O: '#171324', Y: '#facc15', R: '#e11d48', L: '#fda4af', W: '#ffffff' }, 0, 0, 2);
    });
  }

  private static generateTiles(scene: Phaser.Scene): void {
    // Grass Top
    createCanvasTexture(scene, 'tile_grass_top', 32, 32, (ctx) => {
      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#6d411c';
      ctx.fillRect(4, 16, 4, 4);
      ctx.fillRect(18, 22, 6, 4);
      ctx.fillRect(24, 14, 4, 4);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(0, 0, 32, 10);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(0, 0, 32, 6);
      ctx.fillStyle = '#86efac';
      ctx.fillRect(2, 0, 6, 2);
      ctx.fillRect(14, 0, 8, 2);
      ctx.fillStyle = '#14532d';
      ctx.fillRect(0, 10, 32, 2);
    });

    // Dirt
    createCanvasTexture(scene, 'tile_dirt', 32, 32, (ctx) => {
      ctx.fillStyle = '#784922';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#5e3615';
      ctx.fillRect(2, 4, 6, 4);
      ctx.fillRect(18, 8, 6, 6);
      ctx.fillRect(8, 20, 6, 4);
      ctx.fillStyle = '#965e2e';
      ctx.fillRect(10, 8, 4, 2);
    });

    // Ice Top & Sub-Ice
    createCanvasTexture(scene, 'tile_ice_top', 32, 32, (ctx) => {
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(0, 0, 32, 10);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(0, 0, 32, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, 1, 10, 2);
      ctx.fillRect(20, 2, 8, 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(6, 16, 8, 6);
      ctx.fillRect(20, 22, 6, 4);
    });

    // Underground Stone
    createCanvasTexture(scene, 'tile_underground_top', 32, 32, (ctx) => {
      ctx.fillStyle = '#312e81';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#4f46e5';
      ctx.fillRect(0, 0, 32, 6);
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, 14, 32, 2);
      ctx.fillRect(14, 0, 2, 14);
      ctx.fillRect(26, 16, 2, 16);
    });

    // Castle Obsidian Brick
    createCanvasTexture(scene, 'tile_castle_top', 32, 32, (ctx) => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(0, 0, 32, 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 15, 32, 2);
      ctx.fillRect(15, 0, 2, 15);
      ctx.fillRect(7, 17, 2, 15);
      ctx.fillRect(23, 17, 2, 15);
    });

    // Forest Moss Top
    createCanvasTexture(scene, 'tile_forest_top', 32, 32, (ctx) => {
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#047857';
      ctx.fillRect(0, 0, 32, 10);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(0, 0, 32, 6);
      ctx.fillStyle = '#6ee7b7';
      ctx.fillRect(3, 1, 7, 2);
      ctx.fillRect(18, 2, 6, 2);
    });

    // Aquatic Coral & Seabed Tiles
    createCanvasTexture(scene, 'tile_coral_top', 32, 32, (ctx) => {
      ctx.fillStyle = '#0e7490';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(0, 0, 32, 7);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(4, 2, 6, 4);
      ctx.fillRect(20, 1, 8, 5);
    });
    createCanvasTexture(scene, 'tile_coral_sub', 32, 32, (ctx) => {
      ctx.fillStyle = '#155e75';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#083344';
      ctx.fillRect(6, 10, 6, 4);
      ctx.fillRect(20, 20, 6, 4);
    });

    // Desert Sandstone Tiles
    createCanvasTexture(scene, 'tile_desert_top', 32, 32, (ctx) => {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, 0, 32, 8);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(2, 1, 10, 2);
      ctx.fillRect(18, 2, 8, 2);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(6, 18, 8, 3);
      ctx.fillRect(20, 24, 6, 3);
    });
    createCanvasTexture(scene, 'tile_desert_sub', 32, 32, (ctx) => {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(4, 8, 8, 4);
      ctx.fillRect(18, 18, 8, 4);
    });

    // Volcanic Basalt Lava-Rock Tile
    createCanvasTexture(scene, 'tile_lava_rock', 32, 32, (ctx) => {
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#44403c';
      ctx.fillRect(0, 0, 32, 6);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(4, 10, 6, 2);
      ctx.fillRect(18, 20, 8, 2);
    });

    // Solid Block
    createCanvasTexture(scene, 'tile_solid_stone', 32, 32, (ctx) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#475569';
      ctx.fillRect(2, 2, 28, 28);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(2, 2, 28, 3);
      ctx.fillRect(2, 2, 3, 28);
      ctx.fillStyle = '#334155';
      ctx.fillRect(6, 6, 20, 20);
    });

    // Destructible Brick
    createCanvasTexture(scene, 'tile_brick', 32, 32, (ctx) => {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 0, 32, 2);
      ctx.fillRect(0, 16, 32, 2);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(0, 14, 32, 2);
      ctx.fillRect(0, 30, 32, 2);
      ctx.fillRect(14, 0, 2, 14);
      ctx.fillRect(6, 16, 2, 14);
      ctx.fillRect(22, 16, 2, 14);
    });

    // Falling Block (cracked)
    createCanvasTexture(scene, 'tile_block_falling', 32, 32, (ctx) => {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(2, 2, 28, 28);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(10, 4, 2, 10);
      ctx.fillRect(12, 14, 6, 2);
      ctx.fillRect(18, 16, 2, 12);
    });

    // Vanishing Block (phasing crystal)
    createCanvasTexture(scene, 'tile_block_vanish', 32, 32, (ctx) => {
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#8b5cf6';
      ctx.fillRect(3, 3, 26, 26);
      ctx.fillStyle = '#ddd6fe';
      ctx.fillRect(8, 8, 16, 16);
      ctx.fillStyle = '#a78bfa';
      ctx.fillRect(11, 11, 10, 10);
    });

    // Question Block (3 frames)
    for (let f = 0; f < 3; f++) {
      const mainColors = ['#f59e0b', '#fbbf24', '#fcd34d'];
      createCanvasTexture(scene, `tile_question_${f}`, 32, 32, (ctx) => {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(0, 0, 32, 32);
        ctx.fillStyle = mainColors[f];
        ctx.fillRect(2, 2, 28, 28);
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(2, 2, 28, 2);
        ctx.fillRect(2, 2, 2, 28);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(12, 8, 10, 4);
        ctx.fillRect(18, 12, 4, 4);
        ctx.fillRect(14, 16, 6, 4);
        ctx.fillRect(14, 22, 4, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(10, 6, 10, 4);
        ctx.fillRect(16, 10, 4, 4);
        ctx.fillRect(12, 14, 6, 4);
        ctx.fillRect(12, 20, 4, 4);
      });
    }

    // Used Block
    createCanvasTexture(scene, 'tile_block_used', 32, 32, (ctx) => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(2, 2, 28, 28);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(5, 5, 3, 3);
      ctx.fillRect(24, 5, 3, 3);
      ctx.fillRect(5, 24, 3, 3);
      ctx.fillRect(24, 24, 3, 3);
    });

    // Fixed Wooden Platform
    createCanvasTexture(scene, 'tile_platform_wood', 32, 20, (ctx) => {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(0, 0, 32, 20);
      ctx.fillStyle = '#a16207';
      ctx.fillRect(0, 2, 32, 12);
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(2, 2, 28, 4);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(2, 0, 8, 3);
      ctx.fillRect(20, 0, 6, 3);
    });

    // Moving Sky-Stone Platform
    createCanvasTexture(scene, 'tile_platform_moving', 96, 20, (ctx) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 2, 96, 16);
      ctx.fillStyle = '#475569';
      ctx.fillRect(2, 2, 92, 12);
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(14, 8, 68, 4);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(4, 6, 6, 6);
      ctx.fillRect(86, 6, 6, 6);
    });

    // Weight-reactive Spring Platform
    createCanvasTexture(scene, 'tile_platform_weight', 96, 20, (ctx) => {
      ctx.fillStyle = '#3f2e0e';
      ctx.fillRect(0, 2, 96, 16);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(2, 2, 92, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(4, 2, 88, 3);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(12, 12, 14, 4);
      ctx.fillRect(70, 12, 14, 4);
    });

    // Lava Hazard Tile (32x32)
    createCanvasTexture(scene, 'tile_lava', 32, 32, (ctx) => {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 4, 32, 28);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(0, 2, 32, 10);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(2, 0, 10, 4);
      ctx.fillRect(18, 2, 10, 4);
      ctx.fillRect(8, 16, 8, 4);
    });

    // Water Surface Tile (32x32 translucent)
    createCanvasTexture(scene, 'tile_water', 32, 32, (ctx) => {
      ctx.fillStyle = 'rgba(14, 165, 233, 0.42)';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.72)';
      ctx.fillRect(0, 0, 32, 4);
    });

    // Spinning Hazard Blade (32x32)
    createCanvasTexture(scene, 'hazard_blade', 32, 32, (ctx) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(6, 6, 20, 20);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(13, 0, 6, 32);
      ctx.fillRect(0, 13, 32, 6);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(10, 10, 12, 12);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(13, 13, 6, 6);
    });

    // Goal Flagpole
    createCanvasTexture(scene, 'goal_flagpole', 64, 224, (ctx) => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(8, 204, 32, 20);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(10, 204, 28, 4);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(21, 16, 6, 188);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(18, 4, 12, 12);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(27, 22, 30, 20);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(35, 27, 10, 10);
    });

    // Secret Alternate Exit Flagpole (Violet / Gold)
    createCanvasTexture(scene, 'secret_goal_flagpole', 64, 224, (ctx) => {
      ctx.fillStyle = '#312e81';
      ctx.fillRect(8, 204, 32, 20);
      ctx.fillStyle = '#8b5cf6';
      ctx.fillRect(10, 204, 28, 4);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(21, 16, 6, 188);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(18, 4, 12, 12);
      ctx.fillStyle = '#7c3aed';
      ctx.fillRect(27, 22, 30, 20);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(35, 27, 10, 10);
    });

    // Checkpoint Flags
    createCanvasTexture(scene, 'checkpoint_flag', 32, 64, (ctx) => {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(6, 8, 4, 56);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(10, 10, 18, 14);
    });
    createCanvasTexture(scene, 'checkpoint_flag_active', 32, 64, (ctx) => {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(6, 8, 4, 56);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(10, 10, 18, 14);
    });
  }

  private static generatePipes(scene: Phaser.Scene): void {
    const drawPipe = (key: string, cDark: string, cMid: string, cLight: string) => {
      createCanvasTexture(scene, key, 64, 64, (ctx) => {
        // Lip
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 64, 24);
        ctx.fillStyle = cDark;
        ctx.fillRect(2, 2, 60, 20);
        ctx.fillStyle = cMid;
        ctx.fillRect(4, 2, 40, 20);
        ctx.fillStyle = cLight;
        ctx.fillRect(8, 2, 10, 20);
        // Shaft
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(4, 24, 56, 40);
        ctx.fillStyle = cDark;
        ctx.fillRect(6, 24, 52, 40);
        ctx.fillStyle = cMid;
        ctx.fillRect(8, 24, 34, 40);
        ctx.fillStyle = cLight;
        ctx.fillRect(12, 24, 8, 40);
      });
    };

    drawPipe('pipe_green', '#047857', '#10b981', '#6ee7b7');
    drawPipe('pipe_secret', '#6d28d9', '#8b5cf6', '#ddd6fe');
  }

  private static generateWorldParallax(scene: Phaser.Scene, worldNumber: number): void {
    const farKey = `bg_far_w${worldNumber}`;
    const nearKey = `bg_near_w${worldNumber}`;

    const farColors: Record<number, { cap: string; body: string; shadow: string }> = {
      1: { cap: '#e0f2fe', body: '#6488b8', shadow: '#4b6c9b' },
      2: { cap: '#34d399', body: '#065f46', shadow: '#064e3b' },
      3: { cap: '#6366f1', body: '#312e81', shadow: '#1e1b4b' },
      4: { cap: '#ffffff', body: '#7dd3fc', shadow: '#0284c7' },
      5: { cap: '#67e8f9', body: '#0e7490', shadow: '#155e75' },
      6: { cap: '#fde68a', body: '#d97706', shadow: '#b45309' },
      7: { cap: '#fb923c', body: '#7c2d12', shadow: '#450a0a' },
      8: { cap: '#a855f7', body: '#3b0764', shadow: '#1e1b4b' },
    };

    const nearColors: Record<number, { c1: string; c2: string }> = {
      1: { c1: '#34a853', c2: '#238b45' },
      2: { c1: '#10b981', c2: '#047857' },
      3: { c1: '#4338ca', c2: '#312e81' },
      4: { c1: '#bae6fd', c2: '#7dd3fc' },
      5: { c1: '#06b6d4', c2: '#0e7490' },
      6: { c1: '#f59e0b', c2: '#d97706' },
      7: { c1: '#9a3412', c2: '#7c2d12' },
      8: { c1: '#581c87', c2: '#3b0764' },
    };

    const fc = farColors[worldNumber] ?? farColors[1];
    const nc = nearColors[worldNumber] ?? nearColors[1];

    createCanvasTexture(scene, farKey, 480, 180, (ctx) => {
      const peaks = [
        { x: 0, w: 180, h: 120 },
        { x: 130, w: 200, h: 155 },
        { x: 290, w: 190, h: 110 },
      ];
      peaks.forEach((pk) => {
        for (let row = 0; row < pk.h; row += 4) {
          const ratio = row / pk.h;
          const span = Math.floor(pk.w * ratio);
          const startX = pk.x + Math.floor((pk.w - span) / 2);
          ctx.fillStyle = row < 28 ? fc.cap : fc.body;
          ctx.fillRect(startX, 180 - pk.h + row, span, 4);
          ctx.fillStyle = row < 28 ? fc.cap : fc.shadow;
          ctx.fillRect(startX + Math.floor(span / 2), 180 - pk.h + row, Math.ceil(span / 2), 4);
        }
      });
    });

    createCanvasTexture(scene, nearKey, 480, 120, (ctx) => {
      const hills = [
        { cx: 90, r: 95 },
        { cx: 250, r: 115 },
        { cx: 410, r: 85 },
      ];
      hills.forEach((h) => {
        for (let y = 0; y < 120; y += 4) {
          const dy = 120 - y;
          if (dy > h.r) continue;
          const halfW = Math.floor(Math.sqrt(h.r * h.r - dy * dy) * 1.15);
          ctx.fillStyle = nc.c1;
          ctx.fillRect(h.cx - halfW, y, halfW * 2, 4);
          ctx.fillStyle = nc.c2;
          ctx.fillRect(h.cx, y, halfW, 4);
        }
      });
    });
  }

  private static generateScenery(scene: Phaser.Scene): void {
    createCanvasTexture(scene, 'prop_cloud', 96, 44, (ctx) => {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(12, 24, 72, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(8, 20, 80, 16);
      ctx.fillRect(18, 10, 26, 16);
      ctx.fillRect(38, 4, 28, 20);
      ctx.fillRect(58, 12, 20, 14);
    });

    createCanvasTexture(scene, 'prop_tree', 64, 96, (ctx) => {
      ctx.fillStyle = '#5c2808';
      ctx.fillRect(24, 52, 16, 44);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(26, 52, 8, 44);
      ctx.fillStyle = '#14532d';
      ctx.fillRect(8, 24, 48, 34);
      ctx.fillRect(14, 12, 36, 16);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(10, 20, 44, 30);
      ctx.fillRect(16, 10, 32, 16);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(14, 22, 18, 10);
      ctx.fillRect(22, 12, 16, 8);
    });

    createCanvasTexture(scene, 'prop_pine_tree', 56, 96, (ctx) => {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(22, 64, 12, 32);
      ctx.fillStyle = '#065f46';
      ctx.fillRect(6, 50, 44, 18);
      ctx.fillRect(12, 32, 32, 20);
      ctx.fillRect(18, 14, 20, 20);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(18, 12, 20, 6);
      ctx.fillRect(12, 30, 14, 4);
    });

    createCanvasTexture(scene, 'prop_palm_tree', 64, 96, (ctx) => {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(28, 34, 8, 62);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(8, 22, 24, 10);
      ctx.fillRect(32, 22, 24, 10);
      ctx.fillRect(14, 12, 36, 12);
    });

    createCanvasTexture(scene, 'prop_cactus', 36, 64, (ctx) => {
      ctx.fillStyle = '#15803d';
      ctx.fillRect(12, 10, 12, 54);
      ctx.fillRect(2, 24, 10, 18);
      ctx.fillRect(24, 20, 10, 18);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(15, 14, 4, 46);
    });

    createCanvasTexture(scene, 'prop_coral', 44, 44, (ctx) => {
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(16, 14, 12, 30);
      ctx.fillRect(4, 18, 12, 10);
      ctx.fillRect(28, 12, 12, 12);
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(18, 16, 4, 10);
    });

    createCanvasTexture(scene, 'prop_crystal', 40, 56, (ctx) => {
      ctx.fillStyle = '#4f46e5';
      ctx.fillRect(12, 12, 16, 44);
      ctx.fillRect(4, 28, 8, 28);
      ctx.fillRect(28, 24, 8, 32);
      ctx.fillStyle = '#a5b4fc';
      ctx.fillRect(16, 16, 6, 26);
    });

    createCanvasTexture(scene, 'prop_volcano_vent', 48, 36, (ctx) => {
      ctx.fillStyle = '#292524';
      ctx.fillRect(4, 12, 40, 24);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(14, 8, 20, 8);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(18, 6, 12, 4);
    });

    createCanvasTexture(scene, 'prop_dark_pillar', 36, 96, (ctx) => {
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(6, 0, 24, 96);
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(10, 8, 6, 80);
      ctx.fillStyle = '#e11d48';
      ctx.fillRect(14, 24, 8, 8);
    });

    createCanvasTexture(scene, 'prop_bush', 56, 28, (ctx) => {
      ctx.fillStyle = '#14532d';
      ctx.fillRect(4, 12, 48, 16);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(6, 10, 44, 16);
      ctx.fillRect(16, 4, 24, 10);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(18, 6, 12, 6);
    });

    createCanvasTexture(scene, 'prop_flowers', 32, 16, (ctx) => {
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(6, 8, 2, 8);
      ctx.fillRect(22, 6, 2, 10);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(4, 4, 6, 6);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(20, 2, 6, 6);
    });
  }

  private static generateParticles(scene: Phaser.Scene): void {
    createCanvasTexture(scene, 'particle_spark', 8, 8, (ctx) => {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(3, 0, 2, 8);
      ctx.fillRect(0, 3, 8, 2);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(2, 2, 4, 4);
    });

    createCanvasTexture(scene, 'particle_dust', 8, 8, (ctx) => {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(1, 1, 6, 6);
    });

    createCanvasTexture(scene, 'particle_brick', 8, 8, (ctx) => {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, 0, 8, 8);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 0, 6, 3);
    });

    createCanvasTexture(scene, 'particle_ice', 8, 8, (ctx) => {
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(1, 1, 6, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(2, 2, 3, 3);
    });
  }
}
