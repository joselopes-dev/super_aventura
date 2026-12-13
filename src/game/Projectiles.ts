import Phaser from 'phaser';
import { audioManager } from './AudioManager';

export type PlayerProjectileKind = 'fire' | 'ice';

export class PlayerProjectile extends Phaser.Physics.Arcade.Sprite {
  public readonly kind: PlayerProjectileKind;
  private lifeMs = 0;
  private readonly maxLifeMs = 2600;
  private bouncesLeft = 4;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    dir: -1 | 1,
    kind: PlayerProjectileKind
  ) {
    super(scene, x, y, kind === 'fire' ? 'proj_fire' : 'proj_ice');
    this.kind = kind;
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(22);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(12, 12);

    if (kind === 'fire') {
      body.setAllowGravity(true);
      body.setVelocity(dir * 420, 120);
      body.setBounce(0.88);
    } else {
      // Ice bolt travels straight and fast
      body.setAllowGravity(false);
      body.setVelocity(dir * 460, 0);
    }
  }

  public updateProjectile(delta: number): void {
    if (!this.active) return;
    this.lifeMs += delta;
    this.angle += delta * 0.45;
    const body = this.body as Phaser.Physics.Arcade.Body;

    if (this.kind === 'fire' && body.blocked.down) {
      body.setVelocityY(-300);
      this.bouncesLeft -= 1;
    }

    if (
      this.lifeMs >= this.maxLifeMs ||
      body.blocked.left ||
      body.blocked.right ||
      this.bouncesLeft <= 0
    ) {
      this.destroy();
    }
  }
}

export class EnemyProjectile extends Phaser.Physics.Arcade.Sprite {
  private lifeMs = 0;
  private readonly maxLifeMs = 3600;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    vx: number,
    vy: number
  ) {
    super(scene, x, y, 'proj_enemy');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(22);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setSize(12, 12);
    body.setVelocity(vx, vy);
  }

  public updateProjectile(delta: number): void {
    if (!this.active) return;
    this.lifeMs += delta;
    this.angle -= delta * 0.5;
    if (this.lifeMs >= this.maxLifeMs) {
      this.destroy();
    }
  }
}

export class ProjectilesManager {
  public readonly playerGroup: Phaser.Physics.Arcade.Group;
  public readonly enemyGroup: Phaser.Physics.Arcade.Group;
  private scene: Phaser.Scene;
  private lastFireTime = 0;
  private readonly maxPlayerProjectiles = 2;
  private readonly cooldownMs = 260;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.playerGroup = scene.physics.add.group({ runChildUpdate: false });
    this.enemyGroup = scene.physics.add.group({ runChildUpdate: false });
  }

  public canSpawnPlayerProjectile(now: number): boolean {
    const activeCount = this.playerGroup
      .getChildren()
      .filter((c) => c.active).length;
    return (
      activeCount < this.maxPlayerProjectiles &&
      now - this.lastFireTime >= this.cooldownMs
    );
  }

  public spawnPlayerProjectile(
    x: number,
    y: number,
    dir: -1 | 1,
    kind: PlayerProjectileKind,
    now: number
  ): boolean {
    if (!this.canSpawnPlayerProjectile(now)) return false;
    this.lastFireTime = now;
    const proj = new PlayerProjectile(this.scene, x, y, dir, kind);
    this.playerGroup.add(proj);
    if (kind === 'fire') audioManager.playFireball();
    else audioManager.playIceBolt();
    return true;
  }

  public spawnEnemyProjectile(
    x: number,
    y: number,
    vx: number,
    vy: number
  ): void {
    const proj = new EnemyProjectile(this.scene, x, y, vx, vy);
    this.enemyGroup.add(proj);
  }

  public updateAll(delta: number): void {
    (this.playerGroup.getChildren() as PlayerProjectile[]).forEach((p) =>
      p.updateProjectile(delta)
    );
    (this.enemyGroup.getChildren() as EnemyProjectile[]).forEach((p) =>
      p.updateProjectile(delta)
    );
  }
}
