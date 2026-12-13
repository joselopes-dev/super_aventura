import Phaser from 'phaser';
import { audioManager } from './AudioManager';
import { BossKey } from './CampaignData';
import { gameState } from './GameState';
import { ProjectilesManager } from './Projectiles';

export type BossState =
  | 'idle'
  | 'patrol'
  | 'leap_slam'
  | 'fire_barrage'
  | 'charge'
  | 'hurt'
  | 'defeated';

export type BossVulnerability =
  | 'balanced'
  | 'fire_weak'
  | 'ice_weak'
  | 'stomp_focus';

export type BossHitSource = 'stomp' | 'fire' | 'ice' | 'star';

export interface BossConfig {
  x: number;
  y: number;
  arenaMinX: number;
  arenaMaxX: number;
  bossKey?: BossKey;
  name?: string;
  maxHp?: number;
  vulnerability?: BossVulnerability;
  isAquatic?: boolean;
  multiPhase?: boolean;
}

export class CastleBoss extends Phaser.Physics.Arcade.Sprite {
  public readonly bossKey: BossKey;
  public readonly bossName: string;
  public hp: number;
  public readonly maxHp: number;
  public readonly vulnerability: BossVulnerability;
  public readonly isAquatic: boolean;
  public readonly multiPhase: boolean;
  public bossState: BossState = 'patrol';

  private arenaMinX: number;
  private arenaMaxX: number;
  private baseY: number;
  private direction: -1 | 1 = -1;
  private stateTimerMs = 0;
  private attackIndex = 0;
  private invulnerableUntil = 0;
  private activated = false;
  private currentPhase = 1;

  constructor(scene: Phaser.Scene, cfg: BossConfig) {
    const bossKey: BossKey = cfg.bossKey ?? 'boss_w1_magma';
    super(scene, cfg.x, cfg.y, bossKey, 0);
    this.bossKey = bossKey;
    this.bossName = cfg.name ?? 'Guardião de Magma';
    this.maxHp = cfg.maxHp ?? 6;
    this.hp = this.maxHp;
    this.vulnerability = cfg.vulnerability ?? 'balanced';
    this.isAquatic = cfg.isAquatic ?? bossKey === 'boss_w5_leviathan';
    this.multiPhase = cfg.multiPhase ?? bossKey === 'boss_w8_umbra';
    this.arenaMinX = cfg.arenaMinX;
    this.arenaMaxX = cfg.arenaMaxX;
    this.baseY = cfg.y;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(this.bossKey === 'boss_w8_umbra' ? 1.35 : 1.25);
    this.setDepth(18);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(42, 54);
    body.setOffset(11, 8);
    body.setCollideWorldBounds(true);

    if (this.isAquatic) {
      body.setAllowGravity(false);
    }

    const animKey = `${this.bossKey}_walk`;
    if (scene.anims.exists(animKey)) {
      this.play(animKey);
    }
  }

  public isDefeated(): boolean {
    return this.bossState === 'defeated';
  }

  private computePhase(): number {
    if (!this.multiPhase) return 1;
    const ratio = this.hp / this.maxHp;
    if (ratio <= 0.34) return 3;
    if (ratio <= 0.67) return 2;
    return 1;
  }

  private syncHud(): void {
    gameState.setBossHud({
      name: this.bossName,
      hp: this.hp,
      maxHp: this.maxHp,
      active: true,
      phase: this.multiPhase ? this.currentPhase : undefined,
      totalPhases: this.multiPhase ? 3 : undefined,
    });
  }

  public takeHit(
    now: number,
    hitSource: BossHitSource,
    onDefeated: (x: number, y: number) => void,
    showFloatingText: (x: number, y: number, text: string, color?: string) => void
  ): boolean {
    if (this.isDefeated() || now < this.invulnerableUntil) return false;

    let dmg = 1;
    let bonusMsg: string | null = null;

    if (hitSource === 'star') {
      dmg = 2;
    } else if (this.vulnerability === 'fire_weak' && hitSource === 'fire') {
      dmg = 2;
      bonusMsg = 'FOGO EFETIVO!';
    } else if (this.vulnerability === 'ice_weak' && hitSource === 'ice') {
      dmg = 2;
      bonusMsg = 'GELO EFETIVO!';
    } else if (this.vulnerability === 'stomp_focus' && hitSource === 'stomp') {
      dmg = 2;
      bonusMsg = 'GOLPE CRÍTICO!';
    }

    this.hp = Math.max(0, this.hp - dmg);
    const nextPhase = this.computePhase();
    const phaseChanged = this.multiPhase && nextPhase > this.currentPhase;
    this.currentPhase = nextPhase;

    this.invulnerableUntil = now + (this.multiPhase ? 600 : 720);
    audioManager.playBossHit();
    this.syncHud();

    if (this.hp <= 0) {
      this.bossState = 'defeated';
      const body = this.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(true);
      body.setVelocity(0, -240);
      body.checkCollision.none = true;
      this.setFrame(2);
      audioManager.playBossDefeat();
      gameState.markBossDefeated(this.bossKey);
      const pts = this.multiPhase ? 6000 : 3000;
      gameState.addScore(pts);
      showFloatingText(this.x, this.y - 44, `+${pts} CHEFÃO!`, '#fde047');

      this.scene.tweens.add({
        targets: this,
        alpha: 0,
        duration: 900,
        delay: 300,
        onComplete: () => {
          gameState.setBossHud(null);
          onDefeated(this.x, this.y);
          this.destroy();
        },
      });
      return true;
    }

    this.bossState = 'hurt';
    this.setFrame(2);
    this.setTint(0xfef08a);

    if (phaseChanged) {
      showFloatingText(this.x, this.y - 42, `FASE ${this.currentPhase}/3!`, '#f43f5e');
    } else if (bonusMsg) {
      showFloatingText(this.x, this.y - 38, bonusMsg, '#38bdf8');
    } else {
      showFloatingText(this.x, this.y - 36, `HP ${this.hp}/${this.maxHp}`, '#fb923c');
    }

    // Final boss shadow teleport between phases
    if (phaseChanged && this.bossKey === 'boss_w8_umbra') {
      const midX = (this.arenaMinX + this.arenaMaxX) / 2;
      this.x = this.x < midX ? this.arenaMaxX - 60 : this.arenaMinX + 60;
    }

    this.scene.time.delayedCall(250, () => {
      if (!this.active || this.isDefeated()) return;
      this.clearTint();
      this.bossState = 'patrol';
      const animKey = `${this.bossKey}_walk`;
      if (this.scene.anims.exists(animKey)) {
        this.play(animKey, true);
      }
    });
    return true;
  }

  public updateBoss(
    time: number,
    delta: number,
    playerX: number,
    playerY: number,
    projectiles: ProjectilesManager
  ): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (!body || this.isDefeated() || !this.active) return;

    const distToPlayer = Math.abs(playerX - this.x);
    if (!this.activated) {
      if (distToPlayer < 580) {
        this.activated = true;
        this.syncHud();
      } else {
        body.setVelocityX(0);
        return;
      }
    }

    if (time < this.invulnerableUntil) {
      this.setAlpha(Math.floor(time / 70) % 2 === 0 ? 0.6 : 1);
    } else {
      this.setAlpha(1);
    }

    const enraged = this.hp <= Math.ceil(this.maxHp / 2) || this.currentPhase >= 2;
    const phaseBoost = this.currentPhase === 3 ? 1.55 : enraged ? 1.32 : 1;

    if (this.x <= this.arenaMinX) this.direction = 1;
    else if (this.x >= this.arenaMaxX) this.direction = -1;

    if (this.isAquatic) {
      // Smooth wave swimming inside oceanic palace
      this.y = this.baseY + Math.sin(time * 0.0032) * 78;
    }

    this.stateTimerMs += delta;

    switch (this.bossState) {
      case 'patrol': {
        const patrolSpd = this.isAquatic ? 115 : 96;
        body.setVelocityX(this.direction * patrolSpd * phaseBoost);
        this.setFlipX(this.direction > 0);
        const attackInterval = this.currentPhase === 3 ? 1150 : enraged ? 1450 : 2050;

        if (this.stateTimerMs >= attackInterval) {
          this.stateTimerMs = 0;
          this.attackIndex = (this.attackIndex + 1) % 3;
          this.direction = playerX >= this.x ? 1 : -1;
          this.setFlipX(this.direction > 0);

          if (this.attackIndex === 0) {
            if (this.isAquatic) {
              // Aquatic dash burst
              this.bossState = 'charge';
              body.setVelocityX(this.direction * 270 * phaseBoost);
            } else {
              // Leap Slam
              this.bossState = 'leap_slam';
              body.setVelocity(this.direction * 205 * phaseBoost, -475);
            }
          } else if (this.attackIndex === 1) {
            // Barrage (more shots in later phases / worlds)
            this.bossState = 'fire_barrage';
            body.setVelocityX(0);
            const shots = this.currentPhase === 3 ? 4 : enraged ? 3 : 2;
            for (let i = 0; i < shots; i++) {
              const vy = (i - (shots - 1) / 2) * 58;
              projectiles.spawnEnemyProjectile(
                this.x + this.direction * 24,
                this.y - 6,
                this.direction * (240 * phaseBoost),
                vy + (playerY < this.y - 40 ? -65 : 0)
              );
            }
            audioManager.playFireball();
          } else {
            // Heavy Charge
            this.bossState = 'charge';
            body.setVelocityX(this.direction * 275 * phaseBoost);
          }
        }
        break;
      }
      case 'leap_slam': {
        if ((body.blocked.down || body.touching.down) && this.stateTimerMs > 180) {
          this.bossState = 'patrol';
          this.stateTimerMs = 0;
        }
        break;
      }
      case 'fire_barrage': {
        body.setVelocityX(0);
        if (this.stateTimerMs >= 500) {
          this.bossState = 'patrol';
          this.stateTimerMs = 0;
        }
        break;
      }
      case 'charge': {
        body.setVelocityX(this.direction * 275 * phaseBoost);
        if (this.stateTimerMs >= 880) {
          this.bossState = 'patrol';
          this.stateTimerMs = 0;
        }
        break;
      }
      case 'hurt': {
        body.setVelocityX(0);
        break;
      }
    }
  }
}
