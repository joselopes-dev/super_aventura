import Phaser from 'phaser';
import { audioManager } from './AudioManager';
import { gameState } from './GameState';
import { ProjectilesManager } from './Projectiles';

export type EnemyKind =
  | 'esporinho'
  | 'cascudo'
  | 'vespao'
  | 'saltitao'
  | 'sombra'
  | 'torreta'
  | 'peixe'
  | 'carapaca';

export type EnemyState =
  | 'patrol'
  | 'chase'
  | 'hidden_shell'
  | 'sliding_shell'
  | 'frozen'
  | 'dead';

export interface EnemySpawn {
  x: number;
  y: number;
  kind: EnemyKind;
  patrolMinX?: number;
  patrolMaxX?: number;
}

export class PatrolEnemy extends Phaser.Physics.Arcade.Sprite {
  public readonly kind: EnemyKind;
  public enemyState: EnemyState = 'patrol';
  public hp: number;
  public isSquashed = false;

  private moveSpeed: number;
  private direction: -1 | 1 = -1;
  private patrolMinX?: number;
  private patrolMaxX?: number;
  private baseY: number;
  private actionTimerMs = 0;
  private frozenUntil = 0;
  private preFreezeState: EnemyState = 'patrol';
  private fireResistant: boolean;

  constructor(scene: Phaser.Scene, spawn: EnemySpawn) {
    const texMap: Record<EnemyKind, string> = {
      esporinho: 'enemy_esporinho',
      cascudo: 'enemy_cascudo',
      vespao: 'enemy_vespao',
      saltitao: 'enemy_saltitao',
      sombra: 'enemy_sombra',
      torreta: 'enemy_torreta',
      peixe: 'enemy_peixe',
      carapaca: 'enemy_carapaca',
    };
    super(scene, spawn.x, spawn.y, texMap[spawn.kind], 0);

    this.kind = spawn.kind;
    this.baseY = spawn.y;
    this.patrolMinX = spawn.patrolMinX;
    this.patrolMaxX = spawn.patrolMaxX;
    this.hp = spawn.kind === 'cascudo' ? 2 : 1;
    this.fireResistant = spawn.kind === 'cascudo';

    const speedMap: Record<EnemyKind, number> = {
      esporinho: 72,
      cascudo: 96,
      vespao: 88,
      saltitao: 65,
      sombra: 95,
      torreta: 0,
      peixe: 82,
      carapaca: 78,
    };
    this.moveSpeed = speedMap[spawn.kind];

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(1.15);
    this.setDepth(15);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(22, 22);
    body.setOffset(5, 8);
    body.setCollideWorldBounds(true);

    if (spawn.kind === 'vespao' || spawn.kind === 'peixe') {
      body.setAllowGravity(false);
    }
    if (spawn.kind === 'torreta') {
      body.setImmovable(true);
    }

    this.playDefaultAnim();
    body.setVelocityX(this.direction * this.moveSpeed);
  }

  private playDefaultAnim(): void {
    const animMap: Partial<Record<EnemyKind, string>> = {
      esporinho: 'esporinho_walk',
      cascudo: 'cascudo_walk',
      vespao: 'vespao_fly',
      saltitao: 'saltitao_idle',
      sombra: 'sombra_move',
      peixe: 'peixe_swim',
      carapaca: 'carapaca_walk',
    };
    const key = animMap[this.kind];
    if (key && this.scene.anims.exists(key)) {
      this.play(key, true);
    }
  }

  public isDead(): boolean {
    return this.enemyState === 'dead' || this.isSquashed;
  }

  public isFrozen(): boolean {
    return this.enemyState === 'frozen';
  }

  public freeze(durationMs = 4200): void {
    if (this.isDead()) return;
    if (this.enemyState !== 'frozen') {
      this.preFreezeState = this.enemyState;
    }
    this.enemyState = 'frozen';
    this.frozenUntil = this.scene.time.now + durationMs;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    body.setImmovable(true);
    this.anims.stop();
    this.setTint(0x67e8f9);
    audioManager.playFreeze();
  }

  public kickShellOrFrozen(playerX: number): void {
    const dir: -1 | 1 = playerX < this.x ? 1 : -1;
    this.direction = dir;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setImmovable(false);
    if (this.enemyState === 'hidden_shell') {
      this.enemyState = 'sliding_shell';
      body.setVelocityX(dir * 320);
      audioManager.playStomp();
    } else if (this.enemyState === 'frozen') {
      this.enemyState = 'sliding_shell';
      body.setAllowGravity(true);
      body.setVelocityX(dir * 340);
      audioManager.playStomp();
    }
  }

  public hitByFireball(): 'defeated' | 'damaged' | 'immune' {
    if (this.isDead()) return 'immune';
    if (this.fireResistant && this.hp > 1) {
      this.hp -= 1;
      this.fireResistant = false;
      this.setTint(0xfca5a5);
      this.scene.time.delayedCall(150, () => {
        if (this.active && !this.isDead()) this.clearTint();
      });
      return 'damaged';
    }
    return 'defeated';
  }

  public updateEnemy(
    time: number,
    delta: number,
    playerX: number,
    playerY: number,
    projectiles: ProjectilesManager
  ): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (!body || this.isDead() || !this.active) return;

    if (this.enemyState === 'frozen') {
      if (time >= this.frozenUntil) {
        this.enemyState = this.preFreezeState;
        body.setImmovable(this.kind === 'torreta');
        this.clearTint();
        this.playDefaultAnim();
      }
      return;
    }

    if (this.enemyState === 'hidden_shell') {
      body.setVelocityX(0);
      return;
    }

    if (this.enemyState === 'sliding_shell') {
      if (body.blocked.left) this.direction = 1;
      else if (body.blocked.right) this.direction = -1;
      body.setVelocityX(this.direction * 320);
      this.angle += this.direction * delta * 0.55;
      return;
    }

    if (body.blocked.left) this.direction = 1;
    else if (body.blocked.right) this.direction = -1;

    if (this.patrolMinX !== undefined && this.x <= this.patrolMinX) {
      this.direction = 1;
    } else if (this.patrolMaxX !== undefined && this.x >= this.patrolMaxX) {
      this.direction = -1;
    }

    switch (this.kind) {
      case 'vespao': {
        body.setVelocityX(this.direction * this.moveSpeed);
        this.y = this.baseY + Math.sin(time * 0.004) * 28;
        this.setFlipX(this.direction > 0);
        break;
      }
      case 'peixe': {
        body.setVelocityX(this.direction * this.moveSpeed);
        this.y = this.baseY + Math.sin(time * 0.0035) * 22;
        this.setFlipX(this.direction > 0);
        break;
      }
      case 'saltitao': {
        this.actionTimerMs += delta;
        const onGround = body.blocked.down || body.touching.down;
        if (onGround && this.actionTimerMs >= 1400) {
          this.actionTimerMs = 0;
          body.setVelocityY(-410);
        }
        body.setVelocityX(this.direction * this.moveSpeed);
        this.setFlipX(this.direction > 0);
        break;
      }
      case 'sombra': {
        const dist = Math.hypot(playerX - this.x, playerY - this.y);
        if (dist < 280) {
          this.enemyState = 'chase';
          this.direction = playerX >= this.x ? 1 : -1;
        } else {
          this.enemyState = 'patrol';
        }
        const spd = this.enemyState === 'chase' ? 128 : this.moveSpeed;
        body.setVelocityX(this.direction * spd);
        this.setFlipX(this.direction > 0);
        break;
      }
      case 'torreta': {
        body.setVelocityX(0);
        this.direction = playerX >= this.x ? 1 : -1;
        this.setFlipX(this.direction > 0);
        this.actionTimerMs += delta;
        if (this.actionTimerMs >= 2300 && Math.abs(playerX - this.x) < 520) {
          this.actionTimerMs = 0;
          projectiles.spawnEnemyProjectile(
            this.x + this.direction * 18,
            this.y - 4,
            this.direction * 220,
            0
          );
        }
        break;
      }
      default: {
        body.setVelocityX(this.direction * this.moveSpeed);
        this.setFlipX(this.direction > 0);
      }
    }
  }

  public enterShell(): void {
    this.enemyState = 'hidden_shell';
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    this.anims.stop();
    this.setFrame(2);
  }

  public defeat(): void {
    if (this.isDead()) return;
    this.enemyState = 'dead';
    this.isSquashed = true;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    body.enable = false;
    this.anims.stop();
    this.setFrame(2);

    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: 320,
      delay: 120,
      onComplete: () => this.destroy(),
    });
  }
}

export class EnemyManager {
  public readonly group: Phaser.Physics.Arcade.Group;
  private scene: Phaser.Scene;
  private sparkEmitter: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.group = scene.physics.add.group({ runChildUpdate: false });

    this.sparkEmitter = scene.add.particles(0, 0, 'particle_dust', {
      speed: { min: 50, max: 130 },
      angle: { min: 190, max: 350 },
      scale: { start: 1.2, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 340,
      gravityY: 250,
      emitting: false,
    });
    this.sparkEmitter.setDepth(22);
  }

  public spawnEnemies(spawns: EnemySpawn[]): void {
    spawns.forEach((s) => {
      const enemy = new PatrolEnemy(this.scene, s);
      this.group.add(enemy);
    });
  }

  public updateAll(
    time: number,
    delta: number,
    worldHeight: number,
    playerX: number,
    playerY: number,
    projectiles: ProjectilesManager
  ): void {
    const children = this.group.getChildren() as PatrolEnemy[];
    for (const enemy of children) {
      if (!enemy.active) continue;
      if (enemy.y > worldHeight + 60) {
        enemy.destroy();
        continue;
      }
      enemy.updateEnemy(time, delta, playerX, playerY, projectiles);
    }
  }

  public defeatEnemy(
    enemy: PatrolEnemy,
    comboStep: number,
    showFloatingScore: (x: number, y: number, text: string, color?: string) => void
  ): void {
    if (enemy.isDead()) return;
    enemy.defeat();
    audioManager.playStomp();
    const pts = gameState.addEnemyDefeated(comboStep);
    this.sparkEmitter.emitParticleAt(enemy.x, enemy.y, 10);
    const label = comboStep >= 5 ? `+${pts} +1 VIDA` : `+${pts}`;
    showFloatingScore(enemy.x, enemy.y - 20, label, '#fef08a');
  }
}
