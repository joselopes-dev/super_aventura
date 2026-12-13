import { useCallback, useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { HUD } from './game/HUD';
import { createPhaserGame } from './game/PhaserConfig';
import { useViewportManager } from './pwa/useViewportManager';

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  const handleViewportResize = useCallback(() => {
    const g = gameRef.current;
    if (g && g.scale) {
      g.scale.refresh();
    }
  }, []);

  const viewport = useViewportManager(handleViewportResize);

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;

    const game = createPhaserGame(containerRef.current);
    gameRef.current = game;
    (window as unknown as { __PHASER_GAME__?: Phaser.Game }).__PHASER_GAME__ = game;

    return () => {
      delete (window as unknown as { __PHASER_GAME__?: Phaser.Game }).__PHASER_GAME__;
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  return (
    <main className="gameplay-surface relative h-dvh w-screen overflow-hidden bg-slate-950">
      <div
        ref={containerRef}
        className="flex h-full w-full items-center justify-center"
        aria-label="Área do jogo Super Aventura"
      />
      <HUD viewport={viewport} />
    </main>
  );
}
