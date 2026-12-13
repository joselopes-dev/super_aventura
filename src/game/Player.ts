import Phaser from 'phaser';
import { audioManager } from './AudioManager';
import {
  EnvironmentType,
  gameState,
  PlayerPowerForm,
  SpecialKeyBinding,
} from './GameState';
import { haptics } from './Haptics';
import { ProjectilesManager } from './Projectiles';

export type PlayerLifeState =
  | 'active'
  | 'hurt'
  | 'dead'
  | 'victory'
  | 'pipe_transition';

export interface PlayerKeys {
  left: Phaser.Input.Keyboard.Key;
  right: Phaser.Input.Keyboard.Key;
  down: Phaser.Input.Keyboard.Key;
  up: Phaser.Input.Keyboard.Key;
  space: Phaser.Input.Keyboard.Key;
  shift: Phaser.Input.Keyboard.Key;
  a: Phaser.Input.Keyboard.Key;
  d: Phaser.Input.Keyboard.Key;
  s: Phaser.Input.Keyboard.Key;
  w: Phaser.Input.Keyboard.Key;
  special: Phaser.Input.Keyboard.Key;
}

export class Player extends Phaser.Physics.Arcade.Sprite {
  private keys: PlayerKeys | null = null;
  private powerForm: PlayerPowerForm = 'small';
  private lifeState: PlayerLifeState = 'active';
  private environment: EnvironmentType = 'grass';
  private inWaterZone = false;
  private oxygen = 100;

  private doubleJumpEnabled = false;
  private jumpsRemaining = 1;
  private coyoteTimerMs = 0;
  private jumpBufferMs = 0;
  private prevJumpHeld = false;
  private prevSpecialHeld = false;
  private jumpCutApplied = false;
  private wasOnGround = false;

  private invulnerableUntil = 0;
  private starUntil = 0;
  private speedDashUntil = 0;
  private speedDashCooldownUntil = 0;
  private comboStep = 0;

  private dustEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private starEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private projectiles: ProjectilesManager;
  private onZeroLivesCallback: () => void = () => {};

  private readonly walkMaxSpeed = 230;
  private readonly runMaxSpeed = 350;
  private readonly speedFormMaxSpeed = 425;
  private readonly groundAccel = 1280;
  private readonly airAccel = 860;
  private readonly turnAccel = 2050;
  private readonly groundDecel = 1480;
  private readonly airDecel = 380;
  private readonly minJumpVelocity = -555;
  private readonly maxJumpVelocity = -585;
  private readonly doubleJumpVelocity = -495;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    projectiles: ProjectilesManager
  ) {
    super(scene, x, y, 'player', 0);
    this.projectiles = projectiles;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(20);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setCollideWorldBounds(true);
    body.setMaxVelocity(480, 840);

    this.dustEmitter = scene.add.particles(0, 0, 'particle_dust', {
      speed: { min: 25, max: 90 },
      angle: { min: 200, max: 340 },
      scale: { start: 1.1, end: 0 },
      alpha: { start: 0.9, end: 0 },
      lifespan: 280,
      gravityY: 160,
      emitting: false,
    });
    this.dustEmitter.setDepth(19);

    this.starEmitter = scene.add.particles(0, 0, 'particle_spark', {
      speed: { min: 25, max: 75 },
      angle: { min: 0, max: 360 },
      scale: { start: 1, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 300,
      emitting: false,
    });
    this.starEmitter.setDepth(21);

    this.bindKeys(gameState.getSnapshot().specialKey);

    const snap = gameState.getSnapshot();
    this.doubleJumpEnabled = snap.doubleJumpEnabled;
    this.setPowerForm(snap.playerForm, false);
    this.playAnimation('idle');
  }

  public bindKeys(specialBinding: SpecialKeyBinding): void {
    if (!this.scene.input.keyboard) return;
    const codeMap: Record<SpecialKeyBinding, number> = {
      KeyF: Phaser.Input.Keyboard.KeyCodes.F,
      KeyX: Phaser.Input.Keyboard.KeyCodes.X,
      KeyC: Phaser.Input.Keyboard.KeyCodes.C,
      KeyJ: Phaser.Input.Keyboard.KeyCodes.J,
    };
    this.keys = {
      left: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      down: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      up: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      space: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      shift: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      a: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      s: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      w: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      special: this.scene.input.keyboard.addKey(codeMap[specialBinding]),
    };
  }

  public setDoubleJumpEnabled(enabled: boolean): void {
    this.doubleJumpEnabled = enabled;
  }

  public setOnZeroLives(cb: () => void): void {
    this.onZeroLivesCallback = cb;
  }

  public setEnvironment(env: EnvironmentType): void {
    this.environment = env;
    if (env !== 'water') {
      this.inWaterZone = false;
      this.oxygen = 100;
      gameState.setWaterStatus(false, 100);
    }
  }

  public setInWaterZone(inWater: boolean): void {
    this.inWaterZone = inWater;
  }

  public refillOxygen(amount = 100): void {
    this.oxygen = Math.min(100, this.oxygen + amount);
    gameState.setWaterStatus(this.inWaterZone, this.oxygen);
  }

  public getPowerForm(): PlayerPowerForm {
    return this.powerForm;
  }

  public getLifeState(): PlayerLifeState {
    return this.lifeState;
  }

  public isStarActive(now = this.scene.time.now): boolean {
    return now < this.starUntil;
  }

  public isInvulnerable(now = this.scene.time.now): boolean {
    return (
      this.lifeState === 'dead' ||
      this.lifeState === 'hurt' ||
      this.lifeState === 'pipe_transition' ||
      this.lifeState === 'victory' ||
      now < this.invulnerableUntil ||
      this.isStarActive(now)
    );
  }

  public getIsDead(): boolean {
    return this.lifeState === 'dead';
  }

  public isPressingDown(): boolean {
    return Boolean(
      this.keys?.down.isDown ||
        this.keys?.s.isDown ||
        gameState.virtualInput.down
    );
  }

  public setPowerForm(form: PlayerPowerForm, playFx = true): void {
    const wasSmall = this.powerForm === 'small';
    this.powerForm = form;
    gameState.setPlayerForm(form);

    const body = this.body as Phaser.Physics.Arcade.Body;
    if (form === 'small') {
      this.setScale(1.08);
      body.setSize(18, 25);
      body.setOffset(7, 6);
    } else {
      if (wasSmall) {
        this.y -= 6;
      }
      this.setScale(1.36);
      body.setSize(18, 26);
      body.setOffset(7, 5);
    }

    if (playFx) {
      this.starEmitter.emitParticleAt(this.x, this.y, 12);
    }
  }

  public activateStar(durationMs = 8500): void {
    this.starUntil = this.scene.time.now + durationMs;
    audioManager.playStarStart();
    audioManager.setFastTempo(true);
    gameState.setStarStatus(true, durationMs);
  }

  public setPipeTransition(active: boolean): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (active) {
      this.lifeState = 'pipe_transition';
      body.setVelocity(0, 0);
      body.setAllowGravity(false);
      body.checkCollision.none = true;
    } else {
      this.lifeState = 'active';
      body.setAllowGravity(true);
      body.checkCollision.none = false;
    }
  }

  public setVictoryState(): void {
    this.lifeState = 'victory';
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    body.setAllowGravity(false);
    this.playAnimation('idle');
  }

  public resetAt(x: number, y: number): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    this.setPosition(x, y);
    body.setVelocity(0, 0);
    body.enable = true;
    body.setAllowGravity(true);
    body.checkCollision.none = false;
    this.lifeState = 'active';
    this.invulnerableUntil = this.scene.time.now + 1500;
    this.coyoteTimerMs = 0;
    this.jumpBufferMs = 0;
    this.comboStep = 0;
    this.oxygen = 100;
    this.jumpsRemaining = this.doubleJumpEnabled ? 2 : 1;
    this.setAlpha(1);
    this.clearTint();
    this.setFlipX(false);
    this.playAnimation('idle');
  }

  public nextComboStep(): number {
    this.comboStep += 1;
    return this.comboStep;
  }

  public bounceFromStomp(holdJumpBoost: boolean): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocityY(holdJumpBoost ? -495 : -345);
    this.jumpCutApplied = false;
    this.jumpsRemaining = this.doubleJumpEnabled ? 1 : 0;
  }

  public takeDamage(
    sourceX: number,
    onZeroLives: () => void,
    bypassFormShrink = false
  ): void {
    const now = this.scene.time.now;
    if (this.isInvulnerable(now)) return;

    gameState.recordDamageTaken();

    if (!bypassFormShrink && this.powerForm !== 'small') {
      this.setPowerForm('small', true);
      audioManager.playShrink();
      haptics.vibrate([25, 25, 25]);
      this.lifeState = 'hurt';
      this.invulnerableUntil = now + 1800;
      const body = this.body as Phaser.Physics.Arcade.Body;
      const knockDir = this.x < sourceX ? -1 : 1;
      body.setVelocity(knockDir * 175, -260);
      this.playAnimation('hurt');

      this.scene.time.delayedCall(260, () => {
        if (!this.scene || this.lifeState === 'dead') return;
        this.lifeState = 'active';
      });
      return;
    }

    const remainingLives = gameState.loseLife();
    audioManager.playHurt();
    haptics.vibrate([40, 30, 45]);

    if (remainingLives <= 0) {
      this.triggerDeathAnimation(onZeroLives);
      return;
    }

    this.lifeState = 'hurt';
    this.invulnerableUntil = now + 1650;
    const body = this.body as Phaser.Physics.Arcade.Body;
    const knockDir = this.x < sourceX ? -1 : 1;
    body.setVelocity(knockDir * 195, -290);
    this.playAnimation('hurt');

    this.scene.time.delayedCall(280, () => {
      if (!this.scene || this.lifeState === 'dead') return;
      this.lifeState = 'active';
    });
  }

  public triggerDeathAnimation(onComplete: () => void): void {
    if (this.lifeState === 'dead') return;
    this.lifeState = 'dead';
    this.setPowerForm('small', false);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(true);
    body.setVelocity(0, -440);
    body.checkCollision.none = true;
    this.playAnimation('hurt');

    this.scene.time.delayedCall(880, () => {
      onComplete();
    });
  }

  private getSheetSuffix(): string {
    if (this.powerForm === 'fire') return '_fire';
    if (this.powerForm === 'ice') return '_ice';
    if (this.powerForm === 'speed') return '_speed';
    return '';
  }

  private playAnimation(
    state: 'idle' | 'walk' | 'run' | 'jump' | 'fall' | 'hurt' | 'skid'
  ): void {
    const key = `player_${state}${this.getSheetSuffix()}`;
    if (this.anims.currentAnim?.key !== key && this.scene.anims.exists(key)) {
      this.play(key, true);
    }
  }

  public updatePlayer(time: number, delta: number): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (
      !body ||
      this.lifeState === 'dead' ||
      this.lifeState === 'victory' ||
      this.lifeState === 'pipe_transition'
    ) {
      return;
    }

    const dtMs = Math.min(delta, 50);
    const dtSec = dtMs / 1000;

    if (this.isStarActive(time)) {
      const colors = [0xfacc15, 0x38bdf8, 0xf472b6, 0x4ade80];
      this.setTint(colors[Math.floor(time / 85) % colors.length]);
      if (Math.random() < 0.35) {
        this.starEmitter.emitParticleAt(
          this.x + (Math.random() - 0.5) * 20,
          this.y + (Math.random() - 0.5) * 24,
          1
        );
      }
      gameState.setStarStatus(true, this.starUntil - time);
    } else {
      if (gameState.getSnapshot().starActive) {
        gameState.setStarStatus(false, 0);
        audioManager.setFastTempo(false);
      }
      this.clearTint();
    }

    if (time < this.invulnerableUntil && !this.isStarActive(time)) {
      this.setAlpha(Math.floor(time / 75) % 2 === 0 ? 0.45 : 1);
    } else {
      this.setAlpha(1);
    }

    const vInput = gameState.virtualInput;
    const moveLeft = Boolean(
      this.keys?.left.isDown || this.keys?.a.isDown || vInput.left
    );
    const moveRight = Boolean(
      this.keys?.right.isDown || this.keys?.d.isDown || vInput.right
    );
    const isRunning = Boolean(this.keys?.shift.isDown || vInput.run);

    const jumpHeld = Boolean(
      this.keys?.space.isDown ||
        this.keys?.up.isDown ||
        this.keys?.w.isDown ||
        vInput.jump
    );
    const jumpKeyJustDown = Boolean(
      this.keys &&
        (Phaser.Input.Keyboard.JustDown(this.keys.space) ||
          Phaser.Input.Keyboard.JustDown(this.keys.up) ||
          Phaser.Input.Keyboard.JustDown(this.keys.w))
    );
    const jumpJustPressed =
      jumpKeyJustDown ||
      (jumpHeld && !this.prevJumpHeld) ||
      gameState.consumeVirtualJumpJustPressed();
    this.prevJumpHeld = jumpHeld;

    const specialHeld = Boolean(this.keys?.special.isDown || vInput.special);
    const specialKeyJustDown = Boolean(
      this.keys && Phaser.Input.Keyboard.JustDown(this.keys.special)
    );
    const specialJustPressed =
      specialKeyJustDown ||
      (specialHeld && !this.prevSpecialHeld) ||
      gameState.consumeVirtualSpecialJustPressed();
    this.prevSpecialHeld = specialHeld;

    const onGround = body.blocked.down || body.touching.down;

    if (onGround && !this.wasOnGround && body.velocity.y >= 0) {
      this.dustEmitter.emitParticleAt(this.x, body.bottom, 5);
      this.comboStep = 0;
      gameState.resetCombo();
    }
    this.wasOnGround = onGround;

    // Water & Oxygen system (dry platforms above water recover oxygen!)
    if (this.inWaterZone) {
      body.setGravityY(-960);
      this.oxygen = Math.max(0, this.oxygen - dtSec * 4.5);
      gameState.setWaterStatus(true, this.oxygen);
      if (this.oxygen <= 0) {
        this.oxygen = 100;
        this.takeDamage(this.x, this.onZeroLivesCallback, true);
      }
      if (body.velocity.y > 165) {
        body.setVelocityY(165);
      }
    } else {
      if (this.oxygen < 100) {
        this.oxygen = Math.min(100, this.oxygen + dtSec * 38);
      }
      gameState.setWaterStatus(this.environment === 'water' && this.oxygen < 100, this.oxygen);

      if (!onGround && body.velocity.y < 0 && jumpHeld) {
        body.setGravityY(-280);
      } else if (!onGround && body.velocity.y > 40) {
        body.setGravityY(260);
      } else {
        body.setGravityY(0);
      }
    }

    if (onGround) {
      this.coyoteTimerMs = 115;
      this.jumpsRemaining = this.doubleJumpEnabled ? 2 : 1;
      this.jumpCutApplied = false;
    } else {
      this.coyoteTimerMs = Math.max(0, this.coyoteTimerMs - dtMs);
    }

    if (jumpJustPressed) {
      this.jumpBufferMs = 125;
    } else {
      this.jumpBufferMs = Math.max(0, this.jumpBufferMs - dtMs);
    }

    let isSkidding = false;

    if (this.lifeState === 'active') {
      const baseRunMax =
        this.powerForm === 'speed' ? this.speedFormMaxSpeed : this.runMaxSpeed;
      const targetMaxSpeed = this.inWaterZone
        ? 185
        : isRunning
          ? baseRunMax
          : this.walkMaxSpeed;

      const isIce = this.environment === 'ice' && !this.inWaterZone;
      const frictionMult = isIce ? 0.24 : 1;
      const accelMult = isIce ? 0.58 : 1;

      let vx = body.velocity.x;
      const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);

      if (time < this.speedDashUntil) {
        // Speed dash burst retains dash velocity
      } else if (dir !== 0) {
        this.setFlipX(dir < 0);
        const turning = (dir > 0 && vx < -35) || (dir < 0 && vx > 35);
        if (turning && onGround && Math.abs(vx) > 110) {
          isSkidding = true;
          if (Math.random() < 0.35) {
            this.dustEmitter.emitParticleAt(this.x, body.bottom, 1);
          }
        }
        const accel = turning
          ? this.turnAccel * frictionMult
          : onGround
            ? this.groundAccel * accelMult
            : this.airAccel;
        vx += dir * accel * dtSec;

        if (dir > 0 && vx > targetMaxSpeed) {
          vx = Math.max(targetMaxSpeed, vx - this.groundDecel * frictionMult * dtSec);
        } else if (dir < 0 && vx < -targetMaxSpeed) {
          vx = Math.min(-targetMaxSpeed, vx + this.groundDecel * frictionMult * dtSec);
        }
      } else {
        const decel = onGround ? this.groundDecel * frictionMult : this.airDecel;
        if (Math.abs(vx) <= decel * dtSec) {
          vx = 0;
        } else {
          vx -= Math.sign(vx) * decel * dtSec;
        }
      }

      body.setVelocityX(vx);

      if (this.inWaterZone) {
        if (jumpJustPressed) {
          body.setVelocityY(-255);
          audioManager.playSwim();
          this.dustEmitter.emitParticleAt(this.x, this.y + 8, 4);
        }
      } else if (this.jumpBufferMs > 0 && this.coyoteTimerMs > 0) {
        const jumpPower =
          Math.abs(vx) > 280 ? this.maxJumpVelocity : this.minJumpVelocity;
        body.setVelocityY(jumpPower);
        this.coyoteTimerMs = 0;
        this.jumpBufferMs = 0;
        this.jumpCutApplied = false;
        this.jumpsRemaining = this.doubleJumpEnabled ? 1 : 0;
        audioManager.playJump(false);
        this.dustEmitter.emitParticleAt(this.x, body.bottom, 6);
      } else if (
        jumpJustPressed &&
        this.doubleJumpEnabled &&
        !onGround &&
        this.jumpsRemaining > 0
      ) {
        body.setVelocityY(this.doubleJumpVelocity);
        this.jumpsRemaining -= 1;
        this.jumpBufferMs = 0;
        this.jumpCutApplied = false;
        audioManager.playJump(true);
        this.dustEmitter.emitParticleAt(this.x, body.bottom, 8);
      }

      if (!this.inWaterZone && !jumpHeld && body.velocity.y < -165 && !this.jumpCutApplied) {
        body.setVelocityY(body.velocity.y * 0.5);
        this.jumpCutApplied = true;
      }

      if (specialJustPressed) {
        const facingDir: -1 | 1 = this.flipX ? -1 : 1;
        if (this.powerForm === 'fire') {
          this.projectiles.spawnPlayerProjectile(
            this.x + facingDir * 16,
            this.y - 2,
            facingDir,
            'fire',
            time
          );
        } else if (this.powerForm === 'ice') {
          this.projectiles.spawnPlayerProjectile(
            this.x + facingDir * 16,
            this.y - 2,
            facingDir,
            'ice',
            time
          );
        } else if (this.powerForm === 'speed' && time >= this.speedDashCooldownUntil) {
          this.speedDashUntil = time + 210;
          this.speedDashCooldownUntil = time + 850;
          body.setVelocityX(facingDir * 475);
          audioManager.playJump(true);
          this.starEmitter.emitParticleAt(this.x, this.y, 10);
        }
      }
    }

    if (this.lifeState === 'hurt') {
      this.playAnimation('hurt');
    } else if (!onGround) {
      this.playAnimation(body.velocity.y < 0 ? 'jump' : 'fall');
    } else if (isSkidding) {
      this.playAnimation('skid');
    } else {
      const absVx = Math.abs(body.velocity.x);
      if (absVx > 16) {
        const useRun =
          (isRunning && absVx > this.walkMaxSpeed + 18) ||
          absVx > this.walkMaxSpeed + 50;
        this.playAnimation(useRun ? 'run' : 'walk');
      } else {
        this.playAnimation('idle');
      }
    }
  }
}
