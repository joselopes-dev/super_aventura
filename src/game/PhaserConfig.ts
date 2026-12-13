import Phaser from 'phaser';
import { GameScene } from './GameScene';

export function createPhaserGame(parent: HTMLElement): Phaser.Game {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.CANVAS,
    parent,
    width: 960,
    height: 540,
    backgroundColor: '#2563eb',
    pixelArt: true,
    roundPixels: true,
    antialias: false,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    fps: {
      target: 60,
      min: 20,
      smoothStep: true,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 1350 },
        debug: false,
      },
    },
    scene: [GameScene],
  };

  return new Phaser.Game(config);
}
