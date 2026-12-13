import Phaser from 'phaser';
import { audioManager } from './AudioManager';
import { gameState, PlayerPowerForm } from './GameState';
import { haptics } from './Haptics';
import { Player } from './Player';

export type CollectibleKind =
  | 'coin'
  | 'coin_special'
  | 'heart'
  | 'clock'
  | 'amulet'
  | 'mushroom'
  | 'fire_flower'
  | 'ice_flower'
  | 'speed_feather'
  | 'star';

export interface CollectibleSpawn {
  x: number;
  y: number;
  kind?: CollectibleKind;
}

export class DynamicPowerUp extends Phaser.Physics.Arcade.Sprite {
  public readonly kind: CollectibleKind;
  private dir: -1 | 1 = 1;
  private moveSpeed: number;

  constructor(scene: Phaser.Scene, x: number, y: number, kind: CollectibleKind) {
    const texMap: Record<string, string> = {
      mushroom: 'item_mushroom',
      fire_flower: 'item_fire_flower',
      ice_flower: 'item_ice_flower',
      speed_feather: 'item_speed_feather',
      star: 'item_star',
      heart: 'heart_pickup',
    };
    super(scene, x, y, texMap[kind] ?? 'item_mushroom');
    this.kind = kind;
    this.moveSpeed = kind === 'star' ? 125 : kind === 'mushroom' ? 88 : 0;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(18);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(22, 22);

    if (kind === 'mushroom' || kind === 'star') {
      body.setAllowGravity(true);
      body.setVelocityX(this.dir * this.moveSpeed);
      if (kind === 'star') {
        body.setBounce(1, 0.85);
        body.setVelocityY(-240);
      }
    } else {
      body.setAllowGravity(false);
      body.setImmovable(true);
    }
  }

  public updatePowerUp(): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (!body || !this.active) return;

    if (this.kind === 'mushroom' || this.kind === 'star') {
      if (body.blocked.left) this.dir = 1;
      else if (body.blocked.right) this.dir = -1;
      body.setVelocityX(this.dir * this.moveSpeed);
      if (this.kind === 'star' && body.blocked.down) {
        body.setVelocityY(-320);
      }
    }
  }
}

export class CollectiblesManager {
  public readonly staticGroup: Phaser.Physics.Arcade.Group;
  public readonly dynamicGroup: Phaser.Physics.Arcade.Group;
  private scene: Phaser.Scene;
  private sparkEmitter: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.staticGroup = scene.physics.add.group({
      allowGravity: false,
      immovable: true,
    });
    this.dynamicGroup = scene.physics.add.group({
      runChildUpdate: false,
    });

    this.sparkEmitter = scene.add.particles(0, 0, 'particle_spark', {
      speed: { min: 45, max: 145 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.3, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 360,
      emitting: false,
    });
    this.sparkEmitter.setDepth(25);
  }

  public spawnStaticItems(spawns: CollectibleSpawn[]): void {
    const texMap: Record<CollectibleKind, string> = {
      coin: 'coin',
      coin_special: 'coin_special',
      heart: 'heart_pickup',
      clock: 'item_clock',
      amulet: 'item_amulet',
      mushroom: 'item_mushroom',
      fire_flower: 'item_fire_flower',
      ice_flower: 'item_ice_flower',
      speed_feather: 'item_speed_feather',
      star: 'item_star',
    };

    spawns.forEach((s, idx) => {
      const kind: CollectibleKind = s.kind ?? 'coin';
      const item = this.staticGroup.create(s.x, s.y, texMap[kind], 0) as Phaser.Physics.Arcade.Sprite;
      item.setData('kind', kind);
      item.setDepth(12);

      if (kind === 'coin') item.play('coin_spin');
      else if (kind === 'coin_special') item.play('coin_special_spin');

      const body = item.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setSize(20, 20);

      this.scene.tweens.add({
        targets: item,
        y: s.y - 5,
        duration: 820,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay: (idx % 6) * 100,
      });
    });
  }

  public spawnPopCoin(
    x: number,
    y: number,
    showFloatingText: (x: number, y: number, text: string, color?: string) => void
  ): void {
    audioManager.playCoin(false);
    gameState.addCoin(1, 100);
    haptics.vibrate(10);

    const popCoin = this.scene.add.sprite(x, y - 16, 'coin', 0);
    popCoin.setDepth(26);
    popCoin.play('coin_spin');
    this.sparkEmitter.emitParticleAt(x, y - 22, 8);
    showFloatingText(x, y - 34, '+100', '#fde047');

    this.scene.tweens.add({
      targets: popCoin,
      y: y - 68,
      duration: 240,
      ease: 'Cubic.easeOut',
      yoyo: true,
      onComplete: () => popCoin.destroy(),
    });
  }

  public spawnBlockItem(x: number, y: number, kind: CollectibleKind): void {
    const item = new DynamicPowerUp(this.scene, x, y - 24, kind);
    this.dynamicGroup.add(item);
    audioManager.playSecretReveal();
  }

  public collectItem(
    itemObj: Phaser.Physics.Arcade.Sprite,
    player: Player,
    showFloatingText: (x: number, y: number, text: string, color?: string) => void
  ): void {
    if (!itemObj.active) return;

    const kind: CollectibleKind =
      itemObj instanceof DynamicPowerUp
        ? itemObj.kind
        : ((itemObj.getData('kind') as CollectibleKind) ?? 'coin');

    const { x, y } = itemObj;
    itemObj.destroy();
    this.sparkEmitter.emitParticleAt(x, y, 10);

    switch (kind) {
      case 'coin':
        audioManager.playCoin(false);
        haptics.vibrate(10);
        gameState.addCoin(1, 100);
        showFloatingText(x, y - 14, '+100', '#fde047');
        break;

      case 'coin_special':
        audioManager.playCoin(true);
        haptics.vibrate(18);
        gameState.addCoin(5, 500);
        showFloatingText(x, y - 16, '+500 MOEDA AZUL!', '#38bdf8');
        break;

      case 'heart':
        audioManager.playPowerUp();
        haptics.vibrate([18, 20, 24]);
        gameState.addLife(1);
        gameState.addScore(500);
        showFloatingText(x, y - 16, '+1 VIDA', '#f87171');
        break;

      case 'clock':
        audioManager.playTimeBonus();
        haptics.vibrate(14);
        player.refillOxygen(100);
        gameState.addTimeBonusSeconds(45);
        gameState.addScore(300);
        showFloatingText(x, y - 16, '+45s TEMPO!', '#fbbf24');
        break;

      case 'amulet':
        audioManager.playPowerUp();
        haptics.vibrate([20, 15, 25]);
        gameState.addScore(1500);
        showFloatingText(x, y - 18, '+1500 AMULETO!', '#f43f5e');
        break;

      case 'mushroom': {
        audioManager.playTransformUp();
        haptics.vibrate([18, 20, 28]);
        if (player.getPowerForm() === 'small') {
          player.setPowerForm('big', true);
        }
        gameState.addScore(1000);
        showFloatingText(x, y - 18, 'FORMA GRANDE!', '#fb923c');
        break;
      }

      case 'fire_flower': {
        audioManager.playTransformUp();
        haptics.vibrate([18, 20, 28]);
        player.setPowerForm('fire', true);
        gameState.addScore(1000);
        showFloatingText(x, y - 18, 'PODER DE FOGO!', '#f97316');
        break;
      }

      case 'ice_flower': {
        audioManager.playTransformUp();
        haptics.vibrate([18, 20, 28]);
        player.setPowerForm('ice', true);
        gameState.addScore(1000);
        showFloatingText(x, y - 18, 'PODER DE GELO!', '#38bdf8');
        break;
      }

      case 'speed_feather': {
        audioManager.playTransformUp();
        haptics.vibrate([18, 20, 28]);
        player.setPowerForm('speed', true);
        gameState.addScore(1000);
        showFloatingText(x, y - 18, 'VELOCIDADE TURBO!', '#a3e635');
        break;
      }

      case 'star': {
        haptics.vibrate([25, 20, 30]);
        player.activateStar(8500);
        gameState.addScore(1000);
        showFloatingText(x, y - 18, 'ESTRELA AURORA!', '#fde047');
        break;
      }
    }
  }

  public resolveProgressivePower(currentForm: PlayerPowerForm): CollectibleKind {
    if (currentForm === 'small') return 'mushroom';
    if (currentForm === 'big') return 'fire_flower';
    return 'ice_flower';
  }

  public updateDynamic(): void {
    (this.dynamicGroup.getChildren() as DynamicPowerUp[]).forEach((item) => {
      if (item.active) item.updatePowerUp();
    });
  }
}
