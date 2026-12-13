import Phaser from 'phaser';

export class CameraController {
  private camera: Phaser.Cameras.Scene2D.Camera;

  constructor(
    scene: Phaser.Scene,
    worldWidth: number,
    worldHeight: number,
    target: Phaser.GameObjects.GameObject
  ) {
    this.camera = scene.cameras.main;
    this.camera.setBounds(0, 0, worldWidth, worldHeight);
    this.camera.startFollow(target, true, 0.11, 0.14);
    this.camera.setDeadzone(90, 50);
  }

  public shakeLight(): void {
    this.camera.shake(110, 0.004);
  }

  public shakeHurt(): void {
    this.camera.shake(220, 0.009);
  }

  public flashVictory(): void {
    this.camera.flash(320, 254, 240, 138);
  }
}
