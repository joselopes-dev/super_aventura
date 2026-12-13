import Phaser from 'phaser';
import { audioManager } from './AudioManager';
import { CollectibleKind, CollectiblesManager } from './Collectibles';
import { EnvironmentType, gameState } from './GameState';
import { haptics } from './Haptics';
import { Player } from './Player';

export type BlockType =
  | 'solid'
  | 'brick'
  | 'question'
  | 'coin_block'
  | 'secret'
  | 'vanish'
  | 'falling_block';

export type BlockReward =
  | 'coin'
  | 'multi_coin'
  | 'progressive_power'
  | CollectibleKind;

export interface BlockPlacement {
  x: number;
  y: number;
  type: BlockType;
  reward?: BlockReward;
}

export type PlatformBehavior =
  | 'linear'
  | 'cycle'
  | 'falling'
  | 'vanishing'
  | 'weight_reactive';

export interface MovingPlatformDef {
  x: number;
  y: number;
  endX: number;
  endY: number;
  speed: number;
  behavior?: PlatformBehavior;
}

export interface FixedPlatformDef {
  x: number;
  y: number;
  tilesWide: number;
}

export type GroundSurfaceType =
  | 'grass'
  | 'forest'
  | 'ice'
  | 'underground'
  | 'water'
  | 'coral'
  | 'desert'
  | 'lava'
  | 'castle';

export interface GroundSegment {
  startTileX: number;
  endTileX: number;
  surface?: GroundSurfaceType;
}

export interface PipeDef {
  x: number;
  y: number; // center y of 64x64 pipe
  kind: 'solid' | 'enemy' | 'in' | 'out' | 'secret_in';
  targetX?: number;
  targetY?: number;
  targetEnv?: EnvironmentType;
}

export interface HazardBladeDef {
  x: number;
  y: number;
  endX: number;
  endY: number;
  speed: number;
}

export interface RectZone {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class InteractiveBlock extends Phaser.Physics.Arcade.Image {
  public readonly blockType: BlockType;
  public readonly reward: BlockReward;
  public isUsed = false;
  public isRevealed: boolean;
  public isVanished = false;
  private isBumping = false;
  private isFalling = false;
  private baseX: number;
  private baseY: number;
  private coinsLeft: number;
  private phaseTimerMs = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    blockType: BlockType,
    reward: BlockReward = 'coin'
  ) {
    const texMap: Record<BlockType, string> = {
      solid: 'tile_solid_stone',
      brick: 'tile_brick',
      question: 'tile_question_0',
      coin_block: 'tile_question_0',
      secret: 'tile_question_0',
      vanish: 'tile_block_vanish',
      falling_block: 'tile_block_falling',
    };
    super(scene, x, y, texMap[blockType]);

    this.blockType = blockType;
    this.reward = reward;
    this.baseX = x;
    this.baseY = y;
    this.isRevealed = blockType !== 'secret';
    this.coinsLeft =
      blockType === 'coin_block' || reward === 'multi_coin' ? 4 : 1;

    if (blockType === 'secret') {
      this.setAlpha(0);
    }

    this.setDepth(10);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
  }

  public updateBlock(delta: number): void {
    if (!this.active || this.blockType !== 'vanish') return;
    this.phaseTimerMs = (this.phaseTimerMs + delta) % 4500;
    const body = this.body as Phaser.Physics.Arcade.StaticBody;

    if (this.phaseTimerMs < 2200) {
      this.isVanished = false;
      this.setAlpha(1);
      body.enable = true;
    } else if (this.phaseTimerMs < 2900) {
      this.isVanished = false;
      this.setAlpha(Math.floor(this.phaseTimerMs / 100) % 2 === 0 ? 0.35 : 0.9);
      body.enable = true;
    } else {
      this.isVanished = true;
      this.setAlpha(0.12);
      body.enable = false;
    }
  }

  public triggerSteppedOn(): void {
    if (this.blockType !== 'falling_block' || this.isFalling || !this.active) return;
    this.isFalling = true;
    const body = this.body as Phaser.Physics.Arcade.StaticBody;

    this.scene.tweens.add({
      targets: this,
      x: this.baseX + 2,
      duration: 45,
      yoyo: true,
      repeat: 5,
      onComplete: () => {
        if (!this.active) return;
        this.x = this.baseX;
        audioManager.playPlatformBreak();
        body.enable = false;
        this.scene.tweens.add({
          targets: this,
          y: this.baseY + 260,
          alpha: 0,
          duration: 500,
          onComplete: () => {
            this.scene.time.delayedCall(3200, () => {
              if (!this.scene) return;
              this.setPosition(this.baseX, this.baseY);
              this.setAlpha(1);
              this.isFalling = false;
              body.enable = true;
              body.updateFromGameObject();
            });
          },
        });
      },
    });
  }

  public hitFromBelow(
    player: Player,
    collectibles: CollectiblesManager,
    brickEmitter: Phaser.GameObjects.Particles.ParticleEmitter,
    showFloatingText: (x: number, y: number, text: string, color?: string) => void
  ): void {
    if (this.isBumping || this.isVanished) return;

    if (this.blockType === 'solid') {
      audioManager.playBump();
      return;
    }

    if (this.blockType === 'secret' && !this.isRevealed) {
      this.isRevealed = true;
      this.setAlpha(1);
      audioManager.playSecretReveal();
      gameState.markSecretDiscovered();
      showFloatingText(this.x, this.y - 38, 'SEGREDO!', '#38bdf8');
    }

    if (this.blockType === 'brick') {
      if (player.getPowerForm() === 'small') {
        audioManager.playBump();
        this.playBumpTween();
      } else {
        audioManager.playBrickBreak();
        haptics.vibrate(14);
        brickEmitter.emitParticleAt(this.x, this.y, 10);
        gameState.addScore(50);
        showFloatingText(this.x, this.y - 16, '+50', '#fdba74');
        this.destroy();
      }
      return;
    }

    if (this.isUsed) {
      audioManager.playBump();
      this.playBumpTween();
      return;
    }

    this.playBumpTween();

    if (this.reward === 'coin' || this.reward === 'multi_coin') {
      this.coinsLeft -= 1;
      collectibles.spawnPopCoin(this.x, this.y, showFloatingText);
      if (this.coinsLeft <= 0) {
        this.isUsed = true;
        this.setTexture('tile_block_used');
      }
      return;
    }

    const resolvedKind: CollectibleKind =
      this.reward === 'progressive_power'
        ? collectibles.resolveProgressivePower(player.getPowerForm())
        : (this.reward as CollectibleKind);

    this.isUsed = true;
    this.setTexture('tile_block_used');
    collectibles.spawnBlockItem(this.x, this.y, resolvedKind);
  }

  private playBumpTween(): void {
    this.isBumping = true;
    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    this.scene.tweens.add({
      targets: this,
      y: this.baseY - 10,
      duration: 85,
      yoyo: true,
      ease: 'Quad.easeOut',
      onUpdate: () => body.updateFromGameObject(),
      onComplete: () => {
        this.y = this.baseY;
        body.updateFromGameObject();
        this.isBumping = false;
      },
    });
  }
}

export class MovingPlatform extends Phaser.Physics.Arcade.Image {
  public readonly behavior: PlatformBehavior;
  private startX: number;
  private startY: number;
  private endX: number;
  private endY: number;
  private speed: number;
  private forward = true;
  private cycleStep = 0;
  private timerMs = 0;
  private fallingTriggered = false;
  public stoodOnThisFrame = false;
  private weightOffsetY = 0;
  public prevX: number;
  public prevY: number;

  constructor(scene: Phaser.Scene, def: MovingPlatformDef) {
    const behavior = def.behavior ?? 'linear';
    const tex =
      behavior === 'weight_reactive'
        ? 'tile_platform_weight'
        : 'tile_platform_moving';
    super(scene, def.x, def.y, tex);

    this.behavior = behavior;
    this.startX = def.x;
    this.startY = def.y;
    this.endX = def.endX;
    this.endY = def.endY;
    this.speed = def.speed;
    this.prevX = def.x;
    this.prevY = def.y;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setImmovable(true);
    body.setSize(96, 18);
    body.setOffset(0, 1);

    this.setDepth(10);
  }

  public triggerSteppedOn(): void {
    this.stoodOnThisFrame = true;
    if (this.behavior === 'falling' && !this.fallingTriggered) {
      this.fallingTriggered = true;
      const body = this.body as Phaser.Physics.Arcade.Body;
      this.scene.tweens.add({
        targets: this,
        x: this.startX + 3,
        duration: 50,
        yoyo: true,
        repeat: 6,
        onComplete: () => {
          if (!this.active) return;
          body.setVelocityY(260);
          audioManager.playPlatformBreak();
          this.scene.time.delayedCall(2600, () => {
            if (!this.scene) return;
            body.setVelocity(0, 0);
            this.setPosition(this.startX, this.startY);
            this.fallingTriggered = false;
          });
        },
      });
    }
  }

  public updatePlatform(delta: number): void {
    this.prevX = this.x;
    this.prevY = this.y;
    const body = this.body as Phaser.Physics.Arcade.Body;

    if (this.behavior === 'vanishing') {
      this.timerMs = (this.timerMs + delta) % 4200;
      if (this.timerMs < 2200) {
        this.setAlpha(1);
        body.enable = true;
      } else if (this.timerMs < 2800) {
        this.setAlpha(Math.floor(this.timerMs / 90) % 2 === 0 ? 0.3 : 0.9);
        body.enable = true;
      } else {
        this.setAlpha(0.12);
        body.enable = false;
      }
      this.stoodOnThisFrame = false;
      return;
    }

    if (this.behavior === 'weight_reactive') {
      const targetOffset = this.stoodOnThisFrame ? 16 : 0;
      this.weightOffsetY += (targetOffset - this.weightOffsetY) * 0.18;
      this.y = this.startY + this.weightOffsetY;
      body.setVelocity(0, 0);
      this.stoodOnThisFrame = false;
      return;
    }

    if (this.behavior === 'falling') {
      this.stoodOnThisFrame = false;
      return;
    }

    let targetX = this.forward ? this.endX : this.startX;
    let targetY = this.forward ? this.endY : this.startY;

    if (this.behavior === 'cycle') {
      const corners = [
        { x: this.endX, y: this.startY },
        { x: this.endX, y: this.endY },
        { x: this.startX, y: this.endY },
        { x: this.startX, y: this.startY },
      ];
      targetX = corners[this.cycleStep].x;
      targetY = corners[this.cycleStep].y;
    }

    const dx = targetX - this.x;
    const dy = targetY - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= 3) {
      if (this.behavior === 'cycle') {
        this.cycleStep = (this.cycleStep + 1) % 4;
      } else {
        this.forward = !this.forward;
      }
      body.setVelocity(0, 0);
      this.stoodOnThisFrame = false;
      return;
    }

    body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    this.stoodOnThisFrame = false;
  }
}

export class PipeObject extends Phaser.Physics.Arcade.Image {
  public readonly pipeDef: PipeDef;

  constructor(scene: Phaser.Scene, def: PipeDef) {
    const tex = def.kind === 'secret_in' ? 'pipe_secret' : 'pipe_green';
    super(scene, def.x, def.y, tex);
    this.pipeDef = def;

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(9);
    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.setSize(58, 64);
    body.updateFromGameObject();
  }
}

export class PipePlantEnemy extends Phaser.Physics.Arcade.Sprite {
  private baseY: number;
  private timerMs = 0;

  constructor(scene: Phaser.Scene, x: number, pipeTopY: number) {
    super(scene, x, pipeTopY + 18, 'enemy_planta');
    this.baseY = pipeTopY + 18;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setImmovable(true);
    body.setSize(22, 26);
    this.setDepth(7);
  }

  public updatePlant(delta: number): void {
    if (!this.active) return;
    this.timerMs = (this.timerMs + delta) % 3600;
    let offset = 0;
    if (this.timerMs < 1300) {
      offset = -Math.min(1, this.timerMs / 500) * 34;
    } else if (this.timerMs < 2000) {
      offset = -(1 - (this.timerMs - 1300) / 700) * 34;
    } else {
      offset = 0;
    }
    this.y = this.baseY + offset;
  }
}

export class HazardBlade extends Phaser.Physics.Arcade.Image {
  private startX: number;
  private startY: number;
  private endX: number;
  private endY: number;
  private speed: number;
  private forward = true;

  constructor(scene: Phaser.Scene, def: HazardBladeDef) {
    super(scene, def.x, def.y, 'hazard_blade');
    this.startX = def.x;
    this.startY = def.y;
    this.endX = def.endX;
    this.endY = def.endY;
    this.speed = def.speed;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setImmovable(true);
    body.setCircle(12, 4, 4);
    this.setDepth(16);
  }

  public updateBlade(delta: number): void {
    if (!this.active) return;
    this.angle += delta * 0.45;
    const tx = this.forward ? this.endX : this.startX;
    const ty = this.forward ? this.endY : this.startY;
    const dx = tx - this.x;
    const dy = ty - this.y;
    const dist = Math.hypot(dx, dy);
    const body = this.body as Phaser.Physics.Arcade.Body;

    if (dist <= 3) {
      this.forward = !this.forward;
      body.setVelocity(0, 0);
      return;
    }
    body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
  }
}

export class PlatformsManager {
  public readonly groundGroup: Phaser.Physics.Arcade.StaticGroup;
  public readonly blocksGroup: Phaser.Physics.Arcade.StaticGroup;
  public readonly movingGroup: Phaser.Physics.Arcade.Group;
  public readonly pipesGroup: Phaser.Physics.Arcade.StaticGroup;
  public readonly pipePlantsGroup: Phaser.Physics.Arcade.Group;
  public readonly lavaGroup: Phaser.Physics.Arcade.StaticGroup;
  public readonly bladesGroup: Phaser.Physics.Arcade.Group;
  public waterZones: RectZone[] = [];

  private brickEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private scene: Phaser.Scene;
  private questionAnimTimer = 0;
  private questionFrame = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.groundGroup = scene.physics.add.staticGroup();
    this.blocksGroup = scene.physics.add.staticGroup();
    this.movingGroup = scene.physics.add.group({
      allowGravity: false,
      immovable: true,
    });
    this.pipesGroup = scene.physics.add.staticGroup();
    this.pipePlantsGroup = scene.physics.add.group({
      allowGravity: false,
      immovable: true,
    });
    this.lavaGroup = scene.physics.add.staticGroup();
    this.bladesGroup = scene.physics.add.group({
      allowGravity: false,
      immovable: true,
    });

    this.brickEmitter = scene.add.particles(0, 0, 'particle_brick', {
      speed: { min: 90, max: 210 },
      angle: { min: 210, max: 330 },
      scale: { start: 1.2, end: 0.4 },
      alpha: { start: 1, end: 0 },
      lifespan: 460,
      gravityY: 600,
      emitting: false,
    });
    this.brickEmitter.setDepth(24);
  }

  public buildGround(
    segments: GroundSegment[],
    worldHeight: number,
    defaultSurface: GroundSurfaceType = 'grass'
  ): void {
    const tileSize = 32;
    const topRowY = worldHeight - tileSize * 2 + 16;
    const bottomRowY = worldHeight - tileSize + 16;

    const topTexMap: Record<GroundSurfaceType, string> = {
      grass: 'tile_grass_top',
      forest: 'tile_forest_top',
      ice: 'tile_ice_top',
      underground: 'tile_underground_top',
      water: 'tile_coral_top',
      coral: 'tile_coral_top',
      desert: 'tile_desert_top',
      lava: 'tile_lava_rock',
      castle: 'tile_castle_top',
    };

    const botTexMap: Record<GroundSurfaceType, string> = {
      grass: 'tile_dirt',
      forest: 'tile_dirt',
      ice: 'tile_ice_top',
      underground: 'tile_underground_top',
      water: 'tile_coral_sub',
      coral: 'tile_coral_sub',
      desert: 'tile_desert_sub',
      lava: 'tile_castle_top',
      castle: 'tile_castle_top',
    };

    segments.forEach((seg) => {
      const surf: GroundSurfaceType = seg.surface ?? defaultSurface;
      const topTex = topTexMap[surf] ?? 'tile_grass_top';
      const botTex = botTexMap[surf] ?? 'tile_dirt';

      for (let tx = seg.startTileX; tx <= seg.endTileX; tx++) {
        const cx = tx * tileSize + 16;
        const top = this.groundGroup.create(cx, topRowY, topTex) as Phaser.Physics.Arcade.Image;
        top.setDepth(5);
        top.refreshBody();

        const bot = this.groundGroup.create(cx, bottomRowY, botTex) as Phaser.Physics.Arcade.Image;
        bot.setDepth(5);
        bot.refreshBody();
      }
    });
  }

  public buildFixedPlatforms(platforms: FixedPlatformDef[]): void {
    platforms.forEach((p) => {
      for (let i = 0; i < p.tilesWide; i++) {
        const tile = this.groundGroup.create(
          p.x + i * 32 + 16,
          p.y,
          'tile_platform_wood'
        ) as Phaser.Physics.Arcade.Image;
        tile.setDepth(8);
        tile.refreshBody();
      }
    });
  }

  public buildBlocks(blocks: BlockPlacement[]): void {
    blocks.forEach((b) => {
      const block = new InteractiveBlock(
        this.scene,
        b.x,
        b.y,
        b.type,
        b.reward ?? 'coin'
      );
      this.blocksGroup.add(block);
      block.refreshBody();
    });
  }

  public buildMovingPlatforms(defs: MovingPlatformDef[]): void {
    defs.forEach((d) => {
      const mp = new MovingPlatform(this.scene, d);
      this.movingGroup.add(mp);
    });
  }

  public buildPipes(pipes: PipeDef[]): void {
    pipes.forEach((def) => {
      const pipe = new PipeObject(this.scene, def);
      this.pipesGroup.add(pipe);
      pipe.refreshBody();
      if (def.kind === 'enemy') {
        const plant = new PipePlantEnemy(this.scene, def.x, def.y - 32);
        this.pipePlantsGroup.add(plant);
      }
    });
  }

  public buildLavaZones(zones: RectZone[]): void {
    zones.forEach((z) => {
      for (let x = z.x + 16; x < z.x + z.width; x += 32) {
        const lava = this.lavaGroup.create(x, z.y + 16, 'tile_lava') as Phaser.Physics.Arcade.Image;
        lava.setDepth(6);
        lava.refreshBody();
      }
    });
  }

  public buildWaterZones(zones: RectZone[]): void {
    this.waterZones = zones;
    zones.forEach((z) => {
      const waterOverlay = this.scene.add.tileSprite(
        z.x + z.width / 2,
        z.y + z.height / 2,
        z.width,
        z.height,
        'tile_water'
      );
      waterOverlay.setDepth(24);
    });
  }

  public buildHazardBlades(blades: HazardBladeDef[]): void {
    blades.forEach((b) => {
      const blade = new HazardBlade(this.scene, b);
      this.bladesGroup.add(blade);
    });
  }

  public update(delta: number): void {
    this.questionAnimTimer += delta;
    if (this.questionAnimTimer >= 200) {
      this.questionAnimTimer = 0;
      this.questionFrame = (this.questionFrame + 1) % 3;
    }

    const blocks = this.blocksGroup.getChildren() as InteractiveBlock[];
    for (const b of blocks) {
      if (!b.active) continue;
      if (
        (b.blockType === 'question' || b.blockType === 'coin_block') &&
        !b.isUsed
      ) {
        b.setTexture(`tile_question_${this.questionFrame}`);
      }
      b.updateBlock(delta);
    }

    (this.movingGroup.getChildren() as MovingPlatform[]).forEach((mp) => {
      if (mp.active) mp.updatePlatform(delta);
    });

    (this.pipePlantsGroup.getChildren() as PipePlantEnemy[]).forEach((p) => {
      if (p.active) p.updatePlant(delta);
    });

    (this.bladesGroup.getChildren() as HazardBlade[]).forEach((bl) => {
      if (bl.active) bl.updateBlade(delta);
    });
  }

  public getBrickEmitter(): Phaser.GameObjects.Particles.ParticleEmitter {
    return this.brickEmitter;
  }
}
