import Phaser from 'phaser';
import { audioManager } from './AudioManager';
import { BossHitSource, CastleBoss } from './Boss';
import { CameraController } from './CameraController';
import { getStageMeta } from './CampaignData';
import { CollectiblesManager, DynamicPowerUp } from './Collectibles';
import { EnemyManager, PatrolEnemy } from './Enemy';
import { EnvironmentType, gameState, GraphicsQuality } from './GameState';
import { haptics } from './Haptics';
import { LevelDefinition, LevelManager } from './LevelManager';
import {
  GroundSurfaceType,
  HazardBlade,
  InteractiveBlock,
  MovingPlatform,
  PipeObject,
  PipePlantEnemy,
  PlatformsManager,
} from './Platforms';
import { PixelArtGenerator } from './PixelArtGenerator';
import { Player } from './Player';
import {
  EnemyProjectile,
  PlayerProjectile,
  ProjectilesManager,
} from './Projectiles';

export interface GameSceneInitData {
  levelIndex?: number;
  autoStart?: boolean;
  keepProgress?: boolean;
}

export class GameScene extends Phaser.Scene {
  private level: LevelDefinition | null = null;
  private levelLoaded = false;
  private pendingLevelIndex = 0;
  private pendingAutoStart = false;
  private pendingKeepProgress = false;
  private loadRunToken = 0;

  private player!: Player;
  private platforms!: PlatformsManager;
  private collectibles!: CollectiblesManager;
  private enemies!: EnemyManager;
  private projectiles!: ProjectilesManager;
  private boss: CastleBoss | null = null;
  private cameraController!: CameraController;

  private farMountains!: Phaser.GameObjects.TileSprite;
  private nearHills!: Phaser.GameObjects.TileSprite;
  private darkOverlay: Phaser.GameObjects.Graphics | null = null;

  private checkpointSprite!: Phaser.Physics.Arcade.Image;
  private goalSprite!: Phaser.Physics.Arcade.Image;
  private secretGoalSprite: Phaser.Physics.Arcade.Image | null = null;
  private respawnPoint = { x: 96, y: 460 };
  private checkpointReached = false;
  private stageFinished = false;
  private isPlaying = false;
  private isPaused = false;
  private currentEnv: EnvironmentType = 'grass';

  private timerMs = 300000;
  private standingPlatform: MovingPlatform | null = null;
  private escKey: Phaser.Input.Keyboard.Key | null = null;
  private jumpKeyRef: Phaser.Input.Keyboard.Key | null = null;
  private victoryEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private graphicsQuality: GraphicsQuality = 'high';
  private visibilityCleanup: (() => void) | null = null;
  private lastPipeUseTime = 0;

  constructor() {
    super({ key: 'GameScene' });
  }

  public init(data?: GameSceneInitData): void {
    this.loadRunToken += 1;
    this.levelLoaded = false;
    this.level = null;

    this.pendingLevelIndex = data?.levelIndex ?? 0;
    this.pendingAutoStart = data?.autoStart ?? false;
    this.pendingKeepProgress = data?.keepProgress ?? false;

    const meta = getStageMeta(this.pendingLevelIndex);
    this.currentEnv = meta.environment;
    this.checkpointReached = false;
    this.stageFinished = false;
    this.isPaused = false;
    this.isPlaying = false;
    this.timerMs = 300000;
    this.standingPlatform = null;
    this.boss = null;
    this.darkOverlay = null;
    this.secretGoalSprite = null;

    gameState.resetRun(
      meta.index,
      meta.stageLabel,
      meta.stageName,
      meta.environment,
      LevelManager.getTotalLevels(),
      this.pendingKeepProgress,
      this.pendingAutoStart
    );

    const snap = gameState.getSnapshot();
    this.graphicsQuality = snap.graphicsQuality;
    audioManager.setMuted(snap.muted);
    audioManager.setMusicMuted(snap.musicMuted);
    audioManager.setEnvironment(meta.environment);
    audioManager.setFastTempo(false);

    if (this.pendingAutoStart) {
      gameState.setScreen('PLAYING');
    } else {
      gameState.setScreen('TITLE_MENU');
    }

    this.registerHudActions();
  }

  public async create(): Promise<void> {
    const token = this.loadRunToken;
    const cached = LevelManager.getLevel(this.pendingLevelIndex);
    const loaded = cached ?? (await LevelManager.loadLevel(this.pendingLevelIndex));
    const status = this.sys.settings.status;

    if (
      token !== this.loadRunToken ||
      status === Phaser.Scenes.SHUTDOWN ||
      status === Phaser.Scenes.DESTROYED
    ) {
      return;
    }

    this.level = loaded;
    this.currentEnv = this.level.environment;
    this.respawnPoint = { ...this.level.playerStart };
    this.isPlaying = this.pendingAutoStart;

    PixelArtGenerator.releaseUnusedRegionAssets(
      this,
      this.level.worldNumber,
      this.level.boss?.bossKey
    );
    PixelArtGenerator.generateAll(
      this,
      this.level.worldNumber,
      this.level.boss?.bossKey
    );

    const { worldWidth, overworldWidth, worldHeight } = this.level;

    this.physics.world.setBounds(0, 0, worldWidth, worldHeight + 180);
    this.physics.world.setBoundsCollision(true, true, true, false);

    this.buildSkyAndParallax(worldWidth, worldHeight);

    this.projectiles = new ProjectilesManager(this);

    this.platforms = new PlatformsManager(this);
    const surfaceMap: Record<EnvironmentType, GroundSurfaceType> = {
      grass: 'grass',
      forest: 'forest',
      underground: 'underground',
      ice: 'ice',
      water: 'coral',
      desert: 'desert',
      lava: 'lava',
      castle: 'castle',
    };
    const defaultSurf: GroundSurfaceType = surfaceMap[this.level.environment] ?? 'grass';
    this.platforms.buildGround(this.level.groundSegments, worldHeight, defaultSurf);
    this.platforms.buildFixedPlatforms(this.level.fixedPlatforms);
    this.platforms.buildBlocks(this.level.blocks);
    this.platforms.buildMovingPlatforms(this.level.movingPlatforms);
    this.platforms.buildPipes(this.level.pipes);
    this.platforms.buildLavaZones(this.level.lavaZones);
    this.platforms.buildWaterZones(this.level.waterZones);
    this.platforms.buildHazardBlades(this.level.hazardBlades);

    this.collectibles = new CollectiblesManager(this);
    this.collectibles.spawnStaticItems(this.level.collectibles);

    this.enemies = new EnemyManager(this);
    this.enemies.spawnEnemies(this.level.enemies);

    this.buildCheckpointsAndGoal();

    this.player = new Player(
      this,
      this.level.playerStart.x,
      this.level.playerStart.y,
      this.projectiles
    );
    this.player.setOnZeroLives(() => this.triggerGameOver());
    this.player.setEnvironment(this.level.environment);

    if (this.level.boss) {
      this.boss = new CastleBoss(this, this.level.boss);
      // Lock goal behind boss defeat in boss stages
      this.goalSprite.setAlpha(0.35);
    }

    this.cameraController = new CameraController(
      this,
      overworldWidth,
      worldHeight,
      this.player
    );

    // Dark underground ambient spotlight mask
    this.darkOverlay = this.add.graphics();
    this.darkOverlay.setDepth(28);
    this.darkOverlay.setScrollFactor(0);
    this.darkOverlay.setVisible(this.currentEnv === 'underground');

    this.victoryEmitter = this.add.particles(0, 0, 'particle_spark', {
      speed: { min: 80, max: 240 },
      angle: { min: 200, max: 340 },
      scale: { start: 1.5, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 700,
      gravityY: 220,
      emitting: false,
    });
    this.victoryEmitter.setDepth(30);

    this.setupCollisions();
    this.setupControlsAndHandlers();
    this.setupLifecycleListeners();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.visibilityCleanup?.();
      this.visibilityCleanup = null;
      this.levelLoaded = false;
    });

    this.levelLoaded = true;

    if (!this.isPlaying) {
      this.physics.pause();
      audioManager.setMusicPaused(true);
    } else {
      this.physics.resume();
      audioManager.startMusic();
      audioManager.setMusicPaused(false);
    }
  }

  private setupLifecycleListeners(): void {
    const onVisibility = () => {
      if (document.hidden) {
        gameState.clearVirtualInput();
        if (this.isPlaying && !this.isPaused && !this.stageFinished) {
          this.pauseGameplay();
        }
      }
    };
    const onBlur = () => {
      gameState.clearVirtualInput();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    this.visibilityCleanup = () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
    };
  }

  private buildSkyAndParallax(worldWidth: number, worldHeight: number): void {
    if (!this.level) return;
    const viewW = this.scale.width;
    const viewH = this.scale.height;

    // Clean up prior stage sky gradient canvas textures to keep GPU/memory lean
    for (let i = 0; i < LevelManager.getTotalLevels(); i++) {
      if (i !== this.level.index && this.textures.exists(`sky_grad_${i}`)) {
        this.textures.remove(`sky_grad_${i}`);
      }
    }

    const skyTexKey = `sky_grad_${this.level.index}`;
    if (!this.textures.exists(skyTexKey)) {
      const canvasTex = this.textures.createCanvas(skyTexKey, 4, viewH);
      if (canvasTex) {
        const ctx = canvasTex.getContext();
        const grad = ctx.createLinearGradient(0, 0, 0, viewH);
        grad.addColorStop(0, this.level.skyTopColor);
        grad.addColorStop(1, this.level.skyBottomColor);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 4, viewH);
        canvasTex.refresh();
      }
    }
    const sky = this.add.image(viewW / 2, viewH / 2, skyTexKey);
    sky.setDisplaySize(viewW, viewH);
    sky.setScrollFactor(0);
    sky.setDepth(-30);

    const farKey = `bg_far_w${this.level.worldNumber}`;
    const nearKey = `bg_near_w${this.level.worldNumber}`;
    const hideOutdoorParallax =
      this.level.environment === 'underground' ||
      this.level.environment === 'castle';

    this.farMountains = this.add.tileSprite(
      viewW / 2,
      viewH - 120,
      viewW,
      180,
      farKey
    );
    this.farMountains.setScrollFactor(0);
    this.farMountains.setDepth(-20);
    this.farMountains.setVisible(
      this.graphicsQuality !== 'low' && !hideOutdoorParallax
    );

    this.nearHills = this.add.tileSprite(
      viewW / 2,
      viewH - 64,
      viewW,
      120,
      nearKey
    );
    this.nearHills.setScrollFactor(0);
    this.nearHills.setDepth(-15);
    this.nearHills.setVisible(!hideOutdoorParallax);

    this.level.scenery.forEach((prop) => {
      const img = this.add.image(prop.x, prop.y, prop.texture);
      if (prop.scale) img.setScale(prop.scale);
      if (prop.texture === 'prop_cloud') {
        img.setDepth(-10);
        img.setScrollFactor(0.75);
      } else {
        img.setDepth(2);
      }
    });

    const horizonColorMap: Record<EnvironmentType, number> = {
      grass: 0x14532d,
      forest: 0x064e3b,
      underground: 0x312e81,
      ice: 0x0284c7,
      water: 0x0891b2,
      desert: 0xd97706,
      lava: 0x9a3412,
      castle: 0x3b0764,
    };
    const horizonLine = this.add.rectangle(
      worldWidth / 2,
      worldHeight - 64,
      worldWidth,
      2,
      horizonColorMap[this.level.environment] ?? 0x14532d,
      0.28
    );
    horizonLine.setDepth(4);
  }

  private buildCheckpointsAndGoal(): void {
    if (!this.level) return;

    this.checkpointSprite = this.physics.add.staticImage(
      this.level.checkpoint.x,
      this.level.checkpoint.y,
      'checkpoint_flag'
    );
    this.checkpointSprite.setDepth(6);
    this.checkpointSprite.refreshBody();

    this.goalSprite = this.physics.add.staticImage(
      this.level.goal.x,
      this.level.goal.y,
      'goal_flagpole'
    );
    this.goalSprite.setDepth(7);
    const goalBody = this.goalSprite.body as Phaser.Physics.Arcade.StaticBody;
    goalBody.setSize(32, 210);
    goalBody.setOffset(16, 10);

    if (this.level.secretGoal) {
      this.secretGoalSprite = this.physics.add.staticImage(
        this.level.secretGoal.x,
        this.level.secretGoal.y,
        'secret_goal_flagpole'
      );
      this.secretGoalSprite.setDepth(7);
      const secBody = this.secretGoalSprite.body as Phaser.Physics.Arcade.StaticBody;
      secBody.setSize(32, 210);
      secBody.setOffset(16, 10);
    }
  }

  private setupCollisions(): void {
    // Player <-> Ground & Pipes
    this.physics.add.collider(this.player, this.platforms.groundGroup);
    this.physics.add.collider(this.player, this.platforms.pipesGroup);

    // Player <-> Blocks (Below hit & Falling block top step)
    this.physics.add.collider(
      this.player,
      this.platforms.blocksGroup,
      (playerObj, blockObj) => {
        const p = playerObj as Player;
        const b = blockObj as InteractiveBlock;
        const pBody = p.body as Phaser.Physics.Arcade.Body;
        const bBody = b.body as Phaser.Physics.Arcade.StaticBody;

        if ((pBody.blocked.down || pBody.touching.down) && bBody.touching.up) {
          b.triggerSteppedOn();
        }

        const hitFromBelow =
          (pBody.blocked.up || bBody.touching.down) &&
          pBody.top >= bBody.bottom - 18 &&
          Math.abs(p.x - b.x) < 28;

        if (hitFromBelow) {
          b.hitFromBelow(
            p,
            this.collectibles,
            this.platforms.getBrickEmitter(),
            this.showFloatingText
          );
          if (this.graphicsQuality !== 'low') {
            this.cameraController.shakeLight();
          }
        }
      },
      (playerObj, blockObj) => {
        const p = playerObj as Player;
        const b = blockObj as InteractiveBlock;
        if (b.isVanished) return false;
        if (!b.isRevealed) {
          const pBody = p.body as Phaser.Physics.Arcade.Body;
          const bBody = b.body as Phaser.Physics.Arcade.StaticBody;
          return pBody.velocity.y < 0 && pBody.top >= bBody.bottom - 18;
        }
        return true;
      },
      this
    );

    // Player <-> Moving/Falling/Weight/Cycle/Vanish Platforms
    this.physics.add.collider(
      this.player,
      this.platforms.movingGroup,
      (playerObj, platformObj) => {
        const p = playerObj as Player;
        const mp = platformObj as MovingPlatform;
        const pBody = p.body as Phaser.Physics.Arcade.Body;
        const mpBody = mp.body as Phaser.Physics.Arcade.Body;
        if (pBody.touching.down && mpBody.touching.up) {
          this.standingPlatform = mp;
          mp.triggerSteppedOn();
        }
      }
    );

    // Dynamic Items & Enemies <-> Terrain
    this.physics.add.collider(this.collectibles.dynamicGroup, this.platforms.groundGroup);
    this.physics.add.collider(this.collectibles.dynamicGroup, this.platforms.blocksGroup);
    this.physics.add.collider(this.collectibles.dynamicGroup, this.platforms.pipesGroup);
    this.physics.add.collider(this.collectibles.dynamicGroup, this.platforms.movingGroup);

    this.physics.add.collider(this.enemies.group, this.platforms.groundGroup);
    this.physics.add.collider(this.enemies.group, this.platforms.blocksGroup);
    this.physics.add.collider(this.enemies.group, this.platforms.pipesGroup);
    this.physics.add.collider(this.enemies.group, this.platforms.movingGroup);

    // Projectiles <-> Terrain
    this.physics.add.collider(this.projectiles.playerGroup, this.platforms.groundGroup);
    this.physics.add.collider(this.projectiles.playerGroup, this.platforms.blocksGroup);
    this.physics.add.collider(this.projectiles.playerGroup, this.platforms.pipesGroup);

    // Player <-> Collectibles
    this.physics.add.overlap(
      this.player,
      this.collectibles.staticGroup,
      (_p, itemObj) => {
        this.collectibles.collectItem(
          itemObj as Phaser.Physics.Arcade.Sprite,
          this.player,
          this.showFloatingText
        );
      }
    );
    this.physics.add.overlap(
      this.player,
      this.collectibles.dynamicGroup,
      (_p, itemObj) => {
        this.collectibles.collectItem(
          itemObj as DynamicPowerUp,
          this.player,
          this.showFloatingText
        );
      }
    );

    // Player Projectiles <-> Enemies & Pipe Plants
    this.physics.add.overlap(
      this.projectiles.playerGroup,
      this.enemies.group,
      (projObj, enemyObj) => {
        const proj = projObj as PlayerProjectile;
        const enemy = enemyObj as PatrolEnemy;
        if (!proj.active || enemy.isDead()) return;

        if (proj.kind === 'ice') {
          proj.destroy();
          enemy.freeze(4200);
          this.showFloatingText(enemy.x, enemy.y - 18, 'CONGELADO!', '#67e8f9');
        } else {
          proj.destroy();
          const res = enemy.hitByFireball();
          if (res === 'defeated') {
            this.enemies.defeatEnemy(enemy, 1, this.showFloatingText);
          } else if (res === 'damaged') {
            audioManager.playBossHit();
            this.showFloatingText(enemy.x, enemy.y - 18, 'ARMADURA!', '#fca5a5');
          }
        }
      }
    );

    this.physics.add.overlap(
      this.projectiles.playerGroup,
      this.platforms.pipePlantsGroup,
      (projObj, plantObj) => {
        const proj = projObj as PlayerProjectile;
        const plant = plantObj as PipePlantEnemy;
        if (!proj.active || !plant.active) return;
        proj.destroy();
        plant.destroy();
        audioManager.playStomp();
        gameState.addScore(200);
        this.showFloatingText(plant.x, plant.y - 18, '+200', '#fef08a');
      }
    );

    // Sliding Shell / Frozen Enemy <-> Other Enemies
    this.physics.add.overlap(
      this.enemies.group,
      this.enemies.group,
      (e1Obj, e2Obj) => {
        const e1 = e1Obj as PatrolEnemy;
        const e2 = e2Obj as PatrolEnemy;
        if (e1 === e2 || e1.isDead() || e2.isDead()) return;
        if (e1.enemyState === 'sliding_shell' && e2.enemyState !== 'sliding_shell') {
          this.enemies.defeatEnemy(e2, this.player.nextComboStep(), this.showFloatingText);
        }
      }
    );

    // Player <-> Enemies
    this.physics.add.overlap(
      this.player,
      this.enemies.group,
      (playerObj, enemyObj) => {
        const p = playerObj as Player;
        const enemy = enemyObj as PatrolEnemy;
        if (enemy.isDead() || p.getIsDead() || this.stageFinished) return;

        // Star invulnerability destroys any enemy on contact!
        if (p.isStarActive(this.time.now)) {
          this.enemies.defeatEnemy(enemy, p.nextComboStep(), this.showFloatingText);
          return;
        }

        const pBody = p.body as Phaser.Physics.Arcade.Body;
        const eBody = enemy.body as Phaser.Physics.Arcade.Body;

        // Frozen enemy: can stand on top or kick sideways!
        if (enemy.isFrozen()) {
          if (pBody.velocity.y >= 0 && pBody.bottom <= eBody.top + 14) {
            p.bounceFromStomp(Boolean(this.jumpKeyRef?.isDown || gameState.virtualInput.jump));
          } else {
            enemy.kickShellOrFrozen(p.x);
          }
          return;
        }

        // Hidden shell: kicking or stomping launches it!
        if (enemy.enemyState === 'hidden_shell') {
          enemy.kickShellOrFrozen(p.x);
          if (pBody.velocity.y > 0) {
            p.bounceFromStomp(false);
          }
          return;
        }

        const isStomp =
          pBody.velocity.y > 0 && pBody.bottom <= eBody.top + eBody.height * 0.64;

        if (isStomp) {
          const jumpHeld = Boolean(
            this.jumpKeyRef?.isDown || gameState.virtualInput.jump
          );
          p.bounceFromStomp(jumpHeld);

          if (enemy.kind === 'carapaca') {
            enemy.enterShell();
            audioManager.playStomp();
            gameState.addScore(100);
            this.showFloatingText(enemy.x, enemy.y - 18, 'CARAPAÇA!', '#86efac');
          } else if (enemy.kind === 'cascudo' && enemy.hp > 1) {
            enemy.hp -= 1;
            audioManager.playBump();
            this.showFloatingText(enemy.x, enemy.y - 18, 'BLINDADO!', '#a5b4fc');
          } else {
            this.enemies.defeatEnemy(
              enemy,
              p.nextComboStep(),
              this.showFloatingText
            );
          }
        } else if (!p.isInvulnerable(this.time.now)) {
          if (this.graphicsQuality !== 'low') {
            this.cameraController.shakeHurt();
          }
          p.takeDamage(enemy.x, () => this.triggerGameOver());
        }
      }
    );

    // Pipe Plants, Enemy Projectiles, Blades, Lava <-> Player
    this.physics.add.overlap(this.player, this.platforms.pipePlantsGroup, (_p, plantObj) => {
      const plant = plantObj as PipePlantEnemy;
      if (!plant.active) return;
      if (this.player.isStarActive(this.time.now)) {
        plant.destroy();
        audioManager.playStomp();
        gameState.addScore(200);
        return;
      }
      if (!this.player.isInvulnerable(this.time.now)) {
        this.cameraController.shakeHurt();
        this.player.takeDamage(plant.x, () => this.triggerGameOver());
      }
    });

    this.physics.add.overlap(this.player, this.projectiles.enemyGroup, (_p, projObj) => {
      const proj = projObj as EnemyProjectile;
      if (!proj.active) return;
      proj.destroy();
      if (!this.player.isInvulnerable(this.time.now)) {
        this.cameraController.shakeHurt();
        this.player.takeDamage(proj.x, () => this.triggerGameOver());
      }
    });

    this.physics.add.overlap(this.player, this.platforms.bladesGroup, (_p, bladeObj) => {
      const blade = bladeObj as HazardBlade;
      if (!this.player.isInvulnerable(this.time.now)) {
        this.cameraController.shakeHurt();
        this.player.takeDamage(blade.x, () => this.triggerGameOver());
      }
    });

    this.physics.add.overlap(this.player, this.platforms.lavaGroup, (_p, lavaObj) => {
      const lava = lavaObj as Phaser.GameObjects.TileSprite;
      if (this.player.isStarActive(this.time.now) || this.player.getIsDead()) return;
      this.cameraController.shakeHurt();
      this.player.takeDamage(lava.x, () => this.triggerGameOver(), true);
      if (!this.player.getIsDead()) {
        this.player.resetAt(this.respawnPoint.x, this.respawnPoint.y);
      }
    });

    // Boss Interactions
    if (this.boss) {
      this.physics.add.collider(this.boss, this.platforms.groundGroup);
      this.physics.add.collider(this.boss, this.platforms.blocksGroup);

      this.physics.add.overlap(
        this.projectiles.playerGroup,
        this.boss,
        (projObj) => {
          const proj = projObj as PlayerProjectile;
          if (!proj.active || !this.boss || this.boss.isDefeated()) return;
          const hitSource: BossHitSource = proj.kind === 'ice' ? 'ice' : 'fire';
          proj.destroy();
          this.boss.takeHit(
            this.time.now,
            hitSource,
            () => this.unlockCastleGoal(),
            this.showFloatingText
          );
        }
      );

      this.physics.add.overlap(this.player, this.boss, () => {
        if (!this.boss || this.boss.isDefeated() || this.player.getIsDead()) return;
        const pBody = this.player.body as Phaser.Physics.Arcade.Body;
        const bBody = this.boss.body as Phaser.Physics.Arcade.Body;
        const isStomp =
          pBody.velocity.y > 0 && pBody.bottom <= bBody.top + bBody.height * 0.48;

        if (this.player.isStarActive(this.time.now) || isStomp) {
          this.player.bounceFromStomp(true);
          const hitSource: BossHitSource = this.player.isStarActive(this.time.now)
            ? 'star'
            : 'stomp';
          this.boss.takeHit(
            this.time.now,
            hitSource,
            () => this.unlockCastleGoal(),
            this.showFloatingText
          );
        } else if (!this.player.isInvulnerable(this.time.now)) {
          this.cameraController.shakeHurt();
          this.player.takeDamage(this.boss.x, () => this.triggerGameOver());
        }
      });
    }

    // Checkpoint & Goal
    this.physics.add.overlap(this.player, this.checkpointSprite, () => {
      if (this.checkpointReached || this.stageFinished) return;
      this.checkpointReached = true;
      this.respawnPoint = {
        x: this.checkpointSprite.x,
        y: this.checkpointSprite.y - 24,
      };
      this.checkpointSprite.setTexture('checkpoint_flag_active');
      audioManager.playCheckpoint();
      haptics.vibrate(20);
      this.showFloatingText(
        this.checkpointSprite.x,
        this.checkpointSprite.y - 46,
        'CHECKPOINT!',
        '#4ade80'
      );
    });

    this.physics.add.overlap(this.player, this.goalSprite, () => {
      if (this.stageFinished || this.player.getIsDead()) return;
      if (this.boss && !this.boss.isDefeated()) {
        this.showFloatingText(
          this.goalSprite.x,
          this.goalSprite.y - 60,
          'DERROTE O CHEFÃO!',
          '#fb923c'
        );
        return;
      }
      this.completeStage(false);
    });

    if (this.secretGoalSprite) {
      this.physics.add.overlap(this.player, this.secretGoalSprite, () => {
        if (this.stageFinished || this.player.getIsDead()) return;
        this.completeStage(true);
      });
    }
  }

  private unlockCastleGoal(): void {
    this.goalSprite.setAlpha(1);
    this.victoryEmitter.emitParticleAt(this.goalSprite.x, this.goalSprite.y - 40, 20);
    this.showFloatingText(this.goalSprite.x, this.goalSprite.y - 80, 'PORTAL LIBERADO!', '#4ade80');
  }

  private checkPipeInteractions(time: number): void {
    if (
      this.player.getLifeState() !== 'active' ||
      time - this.lastPipeUseTime < 900
    ) {
      gameState.setCanEnterPipe(false);
      return;
    }

    const pBody = this.player.body as Phaser.Physics.Arcade.Body;
    const onGround = pBody.blocked.down || pBody.touching.down;
    let standingPipe: PipeObject | null = null;

    if (onGround) {
      const pipes = this.platforms.pipesGroup.getChildren() as PipeObject[];
      for (const pipe of pipes) {
        const k = pipe.pipeDef.kind;
        if (k !== 'in' && k !== 'secret_in' && k !== 'out') continue;
        if (
          pipe.pipeDef.targetX !== undefined &&
          pipe.pipeDef.targetY !== undefined &&
          Math.abs(this.player.x - pipe.x) < 26 &&
          Math.abs(pBody.bottom - (pipe.y - 32)) < 12
        ) {
          standingPipe = pipe;
          break;
        }
      }
    }

    gameState.setCanEnterPipe(Boolean(standingPipe));

    if (standingPipe && this.player.isPressingDown()) {
      this.enterPipe(standingPipe);
    }
  }

  private enterPipe(pipe: PipeObject): void {
    if (!this.level) return;
    const def = pipe.pipeDef;
    if (def.targetX === undefined || def.targetY === undefined) return;
    this.lastPipeUseTime = this.time.now;
    gameState.setCanEnterPipe(false);
    this.player.setPipeTransition(true);
    audioManager.playPipe();
    haptics.vibrate(15);

    if (def.kind === 'secret_in') {
      gameState.markSecretDiscovered(this.level.index);
      this.showFloatingText(pipe.x, pipe.y - 48, 'SEGREDO DESCOBERTO!', '#c084fc');
    }

    this.tweens.add({
      targets: this.player,
      y: this.player.y + 38,
      duration: 360,
      onComplete: () => {
        if (!this.level) return;
        const nextEnv = def.targetEnv ?? this.level.environment;
        this.currentEnv = nextEnv;
        this.player.setEnvironment(nextEnv);
        gameState.setEnvironment(nextEnv);
        audioManager.setEnvironment(nextEnv);
        this.darkOverlay?.setVisible(nextEnv === 'underground');

        // Adjust camera bounds cleanly between overworld and secret chamber
        const minX =
          this.level.secretAreaMinX && def.targetX! >= this.level.secretAreaMinX
            ? this.level.secretAreaMinX
            : 0;
        const maxW =
          minX > 0 ? this.level.worldWidth - minX : this.level.overworldWidth;
        this.cameras.main.setBounds(minX, 0, maxW, this.level.worldHeight);

        this.player.setPosition(def.targetX!, def.targetY!);
        this.player.setPipeTransition(false);
      },
    });
  }

  private setupControlsAndHandlers(): void {
    if (this.input.keyboard) {
      this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
      this.jumpKeyRef = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.escKey.on('down', () => {
        if (this.isPlaying && !this.stageFinished && !this.player.getIsDead()) {
          if (this.isPaused) {
            this.resumeGameplay();
          } else {
            this.pauseGameplay();
          }
        }
      });
    }

    this.registerHudActions();
  }

  private registerHudActions(): void {
    gameState.registerSceneHandlers({
      startGame: (levelIndex = 0, keepProgress = false) => {
        audioManager.unlock();
        this.scene.restart({ levelIndex, autoStart: true, keepProgress });
      },
      openWorldMap: () => {
        audioManager.stopMusic();
        this.isPlaying = false;
        this.isPaused = false;
        this.physics.pause();
      },
      pauseGame: () => this.pauseGameplay(),
      resumeGame: () => this.resumeGameplay(),
      restartLevel: () => {
        audioManager.unlock();
        const targetIndex = this.level?.index ?? this.pendingLevelIndex;
        this.scene.restart({
          levelIndex: targetIndex,
          autoStart: true,
          keepProgress: false,
        });
      },
      nextLevel: () => {
        audioManager.unlock();
        const currentIndex = this.level?.index ?? this.pendingLevelIndex;
        const nextIdx = currentIndex + 1;
        if (nextIdx < LevelManager.getTotalLevels()) {
          this.scene.restart({
            levelIndex: nextIdx,
            autoStart: true,
            keepProgress: true,
          });
        } else {
          this.scene.restart({ levelIndex: 0, autoStart: false, keepProgress: false });
        }
      },
      goToTitle: () => {
        audioManager.stopMusic();
        this.scene.restart({ levelIndex: 0, autoStart: false, keepProgress: false });
      },
      toggleMute: () => {
        audioManager.setMuted(gameState.getSnapshot().muted);
      },
      toggleMusicMute: () => {
        audioManager.setMusicMuted(gameState.getSnapshot().musicMuted);
      },
      toggleDoubleJump: () => {
        this.player?.setDoubleJumpEnabled(gameState.getSnapshot().doubleJumpEnabled);
      },
      setGraphicsQuality: (quality) => {
        this.graphicsQuality = quality;
        if (this.farMountains && this.level) {
          this.farMountains.setVisible(
            quality !== 'low' &&
              this.level.environment !== 'underground' &&
              this.level.environment !== 'castle'
          );
        }
      },
      setSpecialKey: (key) => {
        this.player?.bindKeys(key);
      },
    });
  }

  private pauseGameplay(): void {
    if (!this.isPlaying || this.isPaused || this.stageFinished) return;
    this.isPaused = true;
    this.physics.pause();
    audioManager.playPause();
    audioManager.setMusicPaused(true);
    gameState.setScreen('PAUSED');
  }

  private resumeGameplay(): void {
    if (!this.isPlaying || !this.isPaused) return;
    this.isPaused = false;
    this.physics.resume();
    audioManager.playPause();
    audioManager.setMusicPaused(false);
    gameState.setScreen('PLAYING');
  }

  private completeStage(secretExitUsed = false): void {
    if (!this.level || this.stageFinished) return;
    this.stageFinished = true;
    this.isPlaying = false;
    this.player.setVictoryState();
    audioManager.setFastTempo(false);
    audioManager.setMusicPaused(true);

    const totalLevels = LevelManager.getTotalLevels();
    if (this.level.index === totalLevels - 1) {
      audioManager.playCampaignVictory();
    } else {
      audioManager.playVictory();
    }

    this.cameraController.flashVictory();
    const fxSprite = secretExitUsed && this.secretGoalSprite
      ? this.secretGoalSprite
      : this.goalSprite;
    this.victoryEmitter.emitParticleAt(fxSprite.x, fxSprite.y - 40, 28);

    this.time.delayedCall(650, () => {
      gameState.completeLevel(totalLevels, secretExitUsed);
    });
  }

  private triggerGameOver(): void {
    this.isPlaying = false;
    this.physics.pause();
    audioManager.setFastTempo(false);
    audioManager.setMusicPaused(true);
    audioManager.playGameOver();
    gameState.triggerGameOver();
  }

  private handlePitFall(): void {
    if (this.player.getIsDead() || this.stageFinished) return;
    audioManager.playHurt();
    this.cameraController.shakeHurt();
    const livesLeft = gameState.loseLife();
    if (livesLeft <= 0) {
      this.triggerGameOver();
    } else {
      this.player.setPowerForm('small', false);
      this.player.resetAt(this.respawnPoint.x, this.respawnPoint.y);
      this.showFloatingText(
        this.respawnPoint.x,
        this.respawnPoint.y - 36,
        '-1 VIDA',
        '#fca5a5'
      );
    }
  }

  private updateDarknessSpotlight(): void {
    if (!this.darkOverlay || !this.darkOverlay.visible) return;
    const cam = this.cameras.main;
    const px = this.player.x - cam.scrollX;
    const py = this.player.y - cam.scrollY;
    const w = this.scale.width;
    const h = this.scale.height;

    this.darkOverlay.clear();
    this.darkOverlay.fillStyle(0x050510, 0.36);
    this.darkOverlay.fillRect(0, 0, w, Math.max(0, py - 150));
    this.darkOverlay.fillRect(0, Math.min(h, py + 150), w, Math.max(0, h - (py + 150)));
    this.darkOverlay.fillRect(0, Math.max(0, py - 150), Math.max(0, px - 180), 300);
    this.darkOverlay.fillRect(
      Math.min(w, px + 180),
      Math.max(0, py - 150),
      Math.max(0, w - (px + 180)),
      300
    );
  }

  private showFloatingText = (
    x: number,
    y: number,
    text: string,
    color = '#ffffff'
  ): void => {
    const label = this.add.text(x, y, text, {
      fontFamily: '"Silkscreen", monospace',
      fontSize: '14px',
      color,
      stroke: '#0f172a',
      strokeThickness: 4,
    });
    label.setOrigin(0.5);
    label.setDepth(35);

    this.tweens.add({
      targets: label,
      y: y - 34,
      alpha: 0,
      duration: 700,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  };

  public update(time: number, delta: number): void {
    if (!this.levelLoaded || !this.level || !this.player || !this.farMountains) {
      return;
    }

    const camX = this.cameras.main.scrollX;
    this.farMountains.tilePositionX = camX * 0.18;
    this.nearHills.tilePositionX = camX * 0.42;

    if (!this.isPlaying || this.isPaused || this.stageFinished) {
      return;
    }

    if (this.standingPlatform && this.standingPlatform.active) {
      const pBody = this.player.body as Phaser.Physics.Arcade.Body;
      if (pBody.blocked.down || pBody.touching.down) {
        const dx = this.standingPlatform.x - this.standingPlatform.prevX;
        const dy = this.standingPlatform.y - this.standingPlatform.prevY;
        this.player.x += dx;
        if (dy > 0) this.player.y += dy;
      }
    }
    this.standingPlatform = null;

    // Check water zones overlap
    let insideWater = false;
    for (const wz of this.platforms.waterZones) {
      if (
        this.player.x >= wz.x &&
        this.player.x <= wz.x + wz.width &&
        this.player.y >= wz.y &&
        this.player.y <= wz.y + wz.height
      ) {
        insideWater = true;
        break;
      }
    }
    this.player.setInWaterZone(insideWater);

    this.platforms.update(delta);
    this.collectibles.updateDynamic();
    this.projectiles.updateAll(delta);
    this.player.updatePlayer(time, delta);
    this.enemies.updateAll(
      time,
      delta,
      this.level.worldHeight,
      this.player.x,
      this.player.y,
      this.projectiles
    );
    if (this.boss && !this.boss.isDefeated()) {
      this.boss.updateBoss(
        time,
        delta,
        this.player.x,
        this.player.y,
        this.projectiles
      );
    }

    this.checkPipeInteractions(time);
    this.updateDarknessSpotlight();

    if (this.player.y > this.level.worldHeight + 48) {
      this.handlePitFall();
      return;
    }

    this.timerMs = Math.max(0, this.timerMs - delta);
    const secondsLeft = Math.ceil(this.timerMs / 1000);
    gameState.setTimeRemaining(secondsLeft);
    if (secondsLeft <= 0 && !this.player.getIsDead()) {
      this.player.triggerDeathAnimation(() => this.triggerGameOver());
    }
  }
}
