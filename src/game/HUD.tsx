import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Coins,
  Compass,
  Crown,
  Flame,
  Gamepad2,
  Heart,
  Keyboard,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Snowflake,
  Sparkles,
  Star,
  Trophy,
  Vibrate,
  Volume2,
  VolumeX,
  Waves,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import { PWAStatusBanners } from '../pwa/PWAStatusBanners';
import { RotateDeviceOverlay } from '../pwa/RotateDeviceOverlay';
import { usePWAServiceWorker } from '../pwa/usePWAServiceWorker';
import { ViewportState } from '../pwa/useViewportManager';
import { audioManager } from './AudioManager';
import {
  ACHIEVEMENTS,
  getStageMeta,
  getWorldMeta,
  TOTAL_STAGES,
} from './CampaignData';
import {
  GameSnapshot,
  gameState,
  GraphicsQuality,
  PlayerPowerForm,
  SpecialKeyBinding,
  TouchControlsMode,
} from './GameState';
import { haptics } from './Haptics';
import { WorldMap } from './WorldMap';

type TouchButtonKey = 'left' | 'right' | 'down' | 'run' | 'jump' | 'special';

const FORM_LABELS: Record<PlayerPowerForm, string> = {
  small: 'Normal',
  big: 'Grande',
  fire: 'Fogo',
  ice: 'Gelo',
  speed: 'Turbo',
};

const MEDAL_LABELS: Record<string, string> = {
  no_damage: 'Sem Dano',
  speedrun: 'Contra o Tempo',
  secret_finder: 'Explorador',
  boss_slayer: 'Caça-Chefes',
};

const SPECIAL_KEY_LABELS: Record<SpecialKeyBinding, string> = {
  KeyF: 'F',
  KeyX: 'X',
  KeyC: 'C',
  KeyJ: 'J',
};

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface HUDProps {
  viewport: ViewportState;
}

export const HUD: React.FC<HUDProps> = ({ viewport }) => {
  const [snap, setSnap] = useState<GameSnapshot>(() => gameState.getSnapshot());
  const [showSplash, setShowSplash] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [autoPausedByOrientation, setAutoPausedByOrientation] = useState(false);
  const [activeTouch, setActiveTouch] = useState<Record<TouchButtonKey, boolean>>({
    left: false,
    right: false,
    down: false,
    run: false,
    jump: false,
    special: false,
  });

  const activePointersRef = useRef<Map<number, TouchButtonKey>>(new Map());
  const swState = usePWAServiceWorker();

  useEffect(() => {
    return gameState.subscribe(setSnap);
  }, []);

  // Brief native-like splash screen on boot
  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 600);
    return () => window.clearTimeout(timer);
  }, []);

  // Auto-pause when rotating mobile into portrait during gameplay & auto-resume when back to landscape
  useEffect(() => {
    if (viewport.isPortraitBlocked && snap.screen === 'PLAYING') {
      setAutoPausedByOrientation(true);
      gameState.clearVirtualInput();
      gameState.pauseGame();
    } else if (!viewport.isPortraitBlocked && autoPausedByOrientation) {
      setAutoPausedByOrientation(false);
      if (snap.screen === 'PAUSED') {
        gameState.resumeGame();
      }
    }
  }, [viewport.isPortraitBlocked, snap.screen, autoPausedByOrientation]);

  const clearAllPointers = useCallback(() => {
    activePointersRef.current.clear();
    gameState.clearVirtualInput();
    setActiveTouch({
      left: false,
      right: false,
      down: false,
      run: false,
      jump: false,
      special: false,
    });
  }, []);

  // Clear active touch pointers when leaving active play or rotating
  useEffect(() => {
    if (snap.screen !== 'PLAYING' || viewport.isPortraitBlocked) {
      clearAllPointers();
    }
  }, [snap.screen, viewport.isPortraitBlocked, clearAllPointers]);

  useEffect(() => {
    window.addEventListener('blur', clearAllPointers);
    return () => window.removeEventListener('blur', clearAllPointers);
  }, [clearAllPointers]);

  const syncVirtualStateFromPointers = useCallback(() => {
    const counts: Record<TouchButtonKey, number> = {
      left: 0,
      right: 0,
      down: 0,
      run: 0,
      jump: 0,
      special: 0,
    };
    activePointersRef.current.forEach((btn) => {
      counts[btn] += 1;
    });

    (['left', 'right', 'down', 'run', 'jump', 'special'] as TouchButtonKey[]).forEach(
      (key) => {
        const pressed = counts[key] > 0;
        gameState.setVirtualButton(key, pressed);
      }
    );

    setActiveTouch({
      left: counts.left > 0,
      right: counts.right > 0,
      down: counts.down > 0,
      run: counts.run > 0,
      jump: counts.jump > 0,
      special: counts.special > 0,
    });
  }, []);

  const handlePointerDown = (
    key: TouchButtonKey,
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    audioManager.unlock();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable in synthetic tests
    }
    activePointersRef.current.set(e.pointerId, key);
    syncVirtualStateFromPointers();
  };

  const handlePointerRelease = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.delete(e.pointerId);
      syncVirtualStateFromPointers();
    }
  };

  const handleStartLevel = (levelIndex: number) => {
    audioManager.unlock();
    void viewport.requestLandscapeAndFullscreen();
    gameState.startGame(levelIndex);
  };

  const showTouchControls = (() => {
    if (snap.touchControlsMode === 'always') return true;
    if (snap.touchControlsMode === 'off') return false;
    if (typeof window === 'undefined') return false;
    return (
      viewport.isSmallDevice ||
      window.matchMedia('(pointer: coarse)').matches ||
      'ontouchstart' in window
    );
  })();

  const isPlayingOrPaused =
    snap.screen === 'PLAYING' || snap.screen === 'PAUSED';

  const cycleTouchMode = () => {
    const order: TouchControlsMode[] = ['auto', 'always', 'off'];
    const next = order[(order.indexOf(snap.touchControlsMode) + 1) % order.length];
    gameState.setTouchControlsMode(next);
  };

  const touchModeLabel: Record<TouchControlsMode, string> = {
    auto: 'Auto',
    always: 'Sempre',
    off: 'Ocultos',
  };

  const qualityLabel: Record<GraphicsQuality, string> = {
    high: 'Alta',
    medium: 'Média',
    low: 'Econômica',
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
      {/* App Splash Screen */}
      {showSplash && (
        <div
          onClick={() => setShowSplash(false)}
          className="pointer-events-auto fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 p-6 text-center transition-opacity duration-200"
        >
          <img
            src="/icon.svg"
            alt="Super Aventura"
            className="h-20 w-20 rounded-2xl shadow-2xl"
          />
          <h2 className="font-pixel mt-4 text-2xl text-amber-300">
            SUPER AVENTURA
          </h2>
          <p className="mt-1.5 text-xs text-slate-400">
            Preparando aventura em pixel art...
          </p>
        </div>
      )}

      {/* Top HUD Bar */}
      {isPlayingOrPaused && (
        <header className="pointer-events-auto flex items-center justify-between gap-2 border-b border-slate-800/90 bg-slate-950/88 py-1.5 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pt-[max(0.4rem,env(safe-area-inset-top))] text-slate-100 backdrop-blur-sm sm:gap-4 sm:py-2">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            {/* Lives */}
            <div className="flex items-center gap-1" aria-label={`Vidas: ${snap.lives}`}>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: snap.maxLives }).map((_, i) => (
                  <Heart
                    key={i}
                    className={`h-3.5 w-3.5 transition-transform duration-150 sm:h-4 sm:w-4 ${
                      i < snap.lives
                        ? 'fill-rose-500 text-rose-500 scale-100'
                        : 'fill-slate-800 text-slate-700 scale-90'
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono-num text-xs font-bold text-slate-200 sm:text-sm">
                {snap.lives}
              </span>
            </div>

            {/* Coins */}
            <div className="flex items-center gap-1" aria-label={`Moedas: ${snap.coins}`}>
              <Coins className="h-3.5 w-3.5 text-amber-400 sm:h-4 sm:w-4" />
              <span className="font-mono-num text-xs font-bold text-amber-300 sm:text-sm">
                {String(snap.coins).padStart(2, '0')}
              </span>
            </div>

            {/* Score */}
            <div className="flex items-center gap-1.5">
              <span className="hidden text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:inline">
                Pontos
              </span>
              <span className="font-mono-num text-xs font-bold text-white sm:text-sm">
                {String(snap.score).padStart(6, '0')}
              </span>
            </div>

            {/* Timer */}
            <div className="flex items-center gap-1.5">
              <span className="hidden text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:inline">
                Tempo
              </span>
              <span
                className={`font-mono-num text-xs font-bold sm:text-sm ${
                  snap.timeRemaining <= 45 ? 'text-rose-400' : 'text-emerald-300'
                }`}
              >
                {formatTime(snap.timeRemaining)}
              </span>
            </div>

            {/* Stage Indicator */}
            <div className="hidden items-center gap-2 text-xs text-slate-300 lg:flex">
              <span className="font-pixel text-[11px] text-sky-300">
                Fase {snap.stageLabel}
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="font-medium text-slate-300">{snap.stageName}</span>
            </div>

            {/* Active Player Power Form */}
            <div
              aria-label={`Forma: ${FORM_LABELS[snap.playerForm]}`}
              className={`flex items-center gap-1 text-xs font-bold ${
                snap.playerForm === 'fire'
                  ? 'text-orange-400'
                  : snap.playerForm === 'ice'
                    ? 'text-cyan-300'
                    : snap.playerForm === 'speed'
                      ? 'text-lime-300'
                      : snap.playerForm === 'big'
                        ? 'text-emerald-300'
                        : 'text-slate-400'
              }`}
            >
              {snap.playerForm === 'fire' && <Flame className="h-3.5 w-3.5" />}
              {snap.playerForm === 'ice' && <Snowflake className="h-3.5 w-3.5" />}
              {snap.playerForm === 'speed' && <Wind className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{FORM_LABELS[snap.playerForm]}</span>
            </div>

            {/* Star Invulnerability Countdown */}
            {snap.starActive && (
              <div
                aria-label="Estrela ativa"
                className="flex items-center gap-1 text-xs font-bold text-yellow-300 animate-pulse"
              >
                <Star className="h-3.5 w-3.5 fill-yellow-300" />
                <span className="font-mono-num">
                  {Math.max(1, Math.ceil(snap.starTimeLeftMs / 1000))}s
                </span>
              </div>
            )}

            {/* Water Oxygen Gauge */}
            {snap.inWater && (
              <div
                aria-label={`Oxigênio: ${snap.oxygen}%`}
                className="flex items-center gap-1.5 text-xs font-bold text-sky-300"
              >
                <Waves className="h-3.5 w-3.5" />
                <div className="h-2 w-14 overflow-hidden rounded-full bg-slate-800 sm:w-20">
                  <div
                    className={`h-full transition-all duration-150 ${
                      snap.oxygen <= 30 ? 'bg-rose-500' : 'bg-cyan-400'
                    }`}
                    style={{ width: `${snap.oxygen}%` }}
                  />
                </div>
                <span className="font-mono-num text-[11px]">{snap.oxygen}%</span>
              </div>
            )}

            {/* Combo Counter */}
            {snap.comboCount > 1 && (
              <span className="font-mono-num text-xs font-extrabold text-amber-300">
                Combo x{snap.comboCount}
              </span>
            )}
          </div>

          {/* Right Action Controls */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={cycleTouchMode}
              title={`Controles na tela: ${touchModeLabel[snap.touchControlsMode]}`}
              aria-label="Alternar controles na tela"
              className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors sm:h-9 sm:w-9 ${
                showTouchControls
                  ? 'border-sky-500/60 bg-sky-500/20 text-sky-300'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Gamepad2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                audioManager.unlock();
                gameState.toggleMusicMute();
              }}
              title={snap.musicMuted ? 'Ativar música' : 'Silenciar música'}
              aria-label={snap.musicMuted ? 'Ativar música' : 'Silenciar música'}
              className={`hidden h-8 w-8 items-center justify-center rounded-lg border transition-colors sm:flex sm:h-9 sm:w-9 ${
                !snap.musicMuted && !snap.muted
                  ? 'border-slate-700 bg-slate-900 text-emerald-300 hover:bg-slate-800'
                  : 'border-slate-800 bg-slate-900 text-slate-500 hover:bg-slate-800'
              }`}
            >
              <Music className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                audioManager.unlock();
                gameState.toggleMute();
              }}
              title={snap.muted ? 'Ativar som' : 'Silenciar som'}
              aria-label={snap.muted ? 'Ativar som' : 'Silenciar som'}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 transition-colors hover:bg-slate-800 sm:h-9 sm:w-9"
            >
              {snap.muted ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-sky-300" />
              )}
            </button>

            {viewport.fullscreenSupported && (
              <button
                type="button"
                onClick={() => void viewport.toggleFullscreen()}
                title={viewport.isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
                aria-label={viewport.isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 transition-colors hover:bg-slate-800 sm:h-9 sm:w-9"
              >
                {viewport.isFullscreen ? (
                  <Minimize2 className="h-4 w-4 text-amber-300" />
                ) : (
                  <Maximize2 className="h-4 w-4 text-slate-200" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (snap.screen === 'PLAYING') gameState.pauseGame();
                setShowSettings(true);
              }}
              title="Configurações"
              aria-label="Configurações"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 transition-colors hover:bg-slate-800 sm:h-9 sm:w-9"
            >
              <Settings className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (snap.screen === 'PAUSED') {
                  gameState.resumeGame();
                } else {
                  gameState.pauseGame();
                }
              }}
              aria-label={snap.screen === 'PAUSED' ? 'Retomar jogo' : 'Pausar jogo'}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 sm:h-9 sm:px-3"
            >
              {snap.screen === 'PAUSED' ? (
                <>
                  <Play className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="hidden sm:inline">Retomar</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5 text-amber-300" />
                  <span className="hidden sm:inline">Pausar</span>
                </>
              )}
            </button>
          </div>
        </header>
      )}

      {/* Boss Health Bar & Pipe Prompt */}
      {snap.screen === 'PLAYING' && !viewport.isPortraitBlocked && (
        <div className="pointer-events-none flex flex-col items-center gap-1.5 px-4 pt-2">
          {snap.boss?.active && (
            <div className="w-full max-w-md rounded-xl border border-rose-500/50 bg-slate-950/90 px-3.5 py-2 shadow-xl backdrop-blur-sm">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-rose-200">
                <span className="font-pixel text-[11px] text-orange-300">
                  {snap.boss.name}
                  {snap.boss.totalPhases && snap.boss.phase
                    ? ` · Etapa ${snap.boss.phase}/${snap.boss.totalPhases}`
                    : ''}
                </span>
                <span className="font-mono-num">
                  {snap.boss.hp}/{snap.boss.maxHp}
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-rose-600 to-amber-400 transition-all duration-200"
                  style={{
                    width: `${Math.max(0, (snap.boss.hp / snap.boss.maxHp) * 100)}%`,
                  }}
                />
              </div>
            </div>
          )}

          {snap.canEnterPipe && (
            <div className="rounded-lg border border-emerald-400/50 bg-slate-950/88 px-3 py-1 text-xs font-semibold text-emerald-300 shadow">
              Pressione ↓ para entrar no cano
            </div>
          )}
        </div>
      )}

      {/* Center Overlays */}
      <div className="flex flex-1 items-center justify-center overflow-y-auto p-3 sm:p-4">
        {/* WORLD MAP */}
        {snap.screen === 'WORLD_MAP' && !showSettings && (
          <WorldMap snap={snap} viewport={viewport} />
        )}

        {/* TITLE MENU */}
        {snap.screen === 'TITLE_MENU' && !showSettings && (
          <div className="pointer-events-auto my-auto w-full max-w-2xl rounded-2xl border border-slate-700/80 bg-slate-950/92 p-4 shadow-2xl backdrop-blur-md sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/icon.svg"
                  alt="Emblema Super Aventura"
                  className="h-12 w-12 shrink-0 rounded-xl shadow-md sm:h-14 sm:w-14"
                />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-400">
                    Campanha Completa · 8 Mundos · 32 Fases
                  </p>
                  <h1 className="font-pixel mt-0.5 text-2xl tracking-tight text-amber-300 drop-shadow sm:text-3xl">
                    SUPER AVENTURA
                  </h1>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {viewport.fullscreenSupported && (
                  <button
                    type="button"
                    onClick={() => void viewport.toggleFullscreen()}
                    title={viewport.isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
                    aria-label={viewport.isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-200 transition-colors hover:bg-slate-800"
                  >
                    {viewport.isFullscreen ? (
                      <Minimize2 className="h-4 w-4 text-amber-300" />
                    ) : (
                      <Maximize2 className="h-4 w-4" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowSettings(true)}
                  aria-label="Abrir configurações"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-200 transition-colors hover:bg-slate-800"
                >
                  <Settings className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Saved Stats Strip */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-y border-slate-800 py-2.5 text-xs text-slate-300">
              <span>
                Recorde:{' '}
                <strong className="font-mono-num text-amber-300">
                  {snap.saved.highScore} pts
                </strong>
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span>
                Moedas:{' '}
                <strong className="font-mono-num text-yellow-300">
                  {snap.saved.totalCoinsCollected}
                </strong>
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span>
                Melhor tempo:{' '}
                <strong className="font-mono-num text-emerald-300">
                  {snap.saved.bestTimeRemaining !== null
                    ? formatTime(snap.saved.bestTimeRemaining)
                    : '--:--'}
                </strong>
              </span>
            </div>

            {/* Campaign Progress Summary */}
            {(() => {
              const resumeMeta = getStageMeta(snap.saved.lastStageIndex);
              const resumeWorld = getWorldMeta(resumeMeta.worldNumber);
              const totalStars = Object.values(snap.saved.stageStars).reduce(
                (acc, s) => acc + s,
                0
              );
              return (
                <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/80 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                        <Compass className="h-4 w-4" />
                        <span>
                          Mundo {resumeWorld.worldNumber}: {resumeWorld.name}
                        </span>
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-white">
                        Próxima parada: Fase {resumeMeta.stageLabel} · {resumeMeta.stageName}
                      </div>
                    </div>
                    {snap.saved.campaignCompleted && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
                        <Crown className="h-4 w-4" /> Campeão
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
                    <span>
                      Fases:{' '}
                      <strong className="font-mono-num text-emerald-300">
                        {snap.saved.completedLevels.length}/{TOTAL_STAGES}
                      </strong>
                    </span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span>
                      Estrelas:{' '}
                      <strong className="font-mono-num text-amber-300">
                        {totalStars}/{TOTAL_STAGES * 3}
                      </strong>
                    </span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span>
                      Chefões:{' '}
                      <strong className="font-mono-num text-rose-300">
                        {snap.saved.bossesDefeated.length}/8
                      </strong>
                    </span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span>
                      Segredos:{' '}
                      <strong className="font-mono-num text-purple-300">
                        {snap.saved.secretPathsFound.length}/8
                      </strong>
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* Primary Actions */}
            <div className="mt-4 flex flex-wrap gap-2.5">
              {(snap.saved.lastStageIndex > 0 || snap.saved.unlockedLevel > 0) && (
                <button
                  type="button"
                  onClick={() => handleStartLevel(snap.saved.lastStageIndex)}
                  className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-sky-400 px-4 py-2.5 font-pixel text-xs text-slate-950 shadow-lg transition-transform duration-150 hover:bg-sky-300 active:scale-[0.98] whitespace-nowrap sm:text-sm"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Continuar ({getStageMeta(snap.saved.lastStageIndex).stageLabel})
                </button>
              )}

              <button
                type="button"
                onClick={() => gameState.openWorldMap()}
                className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 font-pixel text-xs text-slate-950 shadow-lg transition-transform duration-150 hover:bg-amber-300 active:scale-[0.98] whitespace-nowrap sm:text-sm"
              >
                <MapIcon className="h-4 w-4" />
                Mapa da Campanha
              </button>

              <button
                type="button"
                onClick={() => handleStartLevel(0)}
                className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 font-pixel text-xs text-slate-950 shadow-lg transition-transform duration-150 hover:bg-emerald-400 active:scale-[0.98] whitespace-nowrap sm:text-sm"
              >
                <Play className="h-4 w-4 fill-current" />
                Iniciar Jogo (1-1)
              </button>

              <PWAInstallButton />

              <button
                type="button"
                onClick={() => setShowSettings(true)}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Settings className="h-4 w-4" />
                Configurações
              </button>
            </div>

            {/* Controls Help */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-slate-400 sm:text-xs">
              <span>← → Mover</span>
              <span aria-hidden="true">·</span>
              <span>↓ Cano</span>
              <span aria-hidden="true">·</span>
              <span>Espaço Pular</span>
              <span aria-hidden="true">·</span>
              <span>Shift Correr</span>
              <span aria-hidden="true">·</span>
              <span>{SPECIAL_KEY_LABELS[snap.specialKey]} Especial</span>
              <span aria-hidden="true">·</span>
              <span>Esc Pausar</span>
              {viewport.isSmallDevice && viewport.isPortrait && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-300">
                    Modo horizontal recomendado ao jogar
                  </span>
                </>
              )}
            </div>
          </div>
        )}

        {/* SETTINGS MODAL */}
        {showSettings && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
            className="pointer-events-auto my-auto w-full max-w-md rounded-2xl border border-slate-700 bg-slate-950/96 p-5 shadow-2xl backdrop-blur-md sm:p-6"
          >
            <div className="flex items-center justify-between">
              <h2 id="settings-title" className="font-pixel text-lg text-amber-300">
                CONFIGURAÇÕES
              </h2>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                aria-label="Fechar configurações"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-sm">
              {/* Sound Effects */}
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5">
                <span className="flex items-center gap-2 font-medium text-slate-200">
                  {snap.muted ? (
                    <VolumeX className="h-4 w-4 text-rose-400" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-sky-400" />
                  )}
                  Efeitos Sonoros
                </span>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.unlock();
                    gameState.toggleMute();
                  }}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                    !snap.muted
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {snap.muted ? 'Desativado' : 'Ativado'}
                </button>
              </div>

              {/* Music */}
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5">
                <span className="flex items-center gap-2 font-medium text-slate-200">
                  <Music className="h-4 w-4 text-emerald-400" />
                  Música 8-bit
                </span>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.unlock();
                    gameState.toggleMusicMute();
                  }}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                    !snap.musicMuted
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {snap.musicMuted ? 'Desativada' : 'Ativada'}
                </button>
              </div>

              {/* Vibration */}
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5">
                <div>
                  <span className="flex items-center gap-2 font-medium text-slate-200">
                    <Vibrate className="h-4 w-4 text-amber-400" />
                    Vibração
                  </span>
                  {!haptics.isSupported() && (
                    <p className="text-[11px] text-slate-500">
                      Não suportada neste navegador
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => gameState.toggleVibration()}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                    snap.vibrationEnabled
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {snap.vibrationEnabled ? 'Ativada' : 'Desativada'}
                </button>
              </div>

              {/* Graphics Quality */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5">
                <span className="flex items-center gap-2 font-medium text-slate-200">
                  <Sparkles className="h-4 w-4 text-sky-300" />
                  Qualidade Gráfica
                </span>
                <div className="flex items-center gap-1 rounded-lg bg-slate-950 p-1">
                  {(['high', 'medium', 'low'] as GraphicsQuality[]).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => gameState.setGraphicsQuality(q)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        snap.graphicsQuality === q
                          ? 'bg-sky-400 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {qualityLabel[q]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Touch Controls Mode */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5">
                <span className="flex items-center gap-2 font-medium text-slate-200">
                  <Gamepad2 className="h-4 w-4 text-purple-300" />
                  Controles Toque
                </span>
                <div className="flex items-center gap-1 rounded-lg bg-slate-950 p-1">
                  {(['auto', 'always', 'off'] as TouchControlsMode[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => gameState.setTouchControlsMode(m)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        snap.touchControlsMode === m
                          ? 'bg-sky-400 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {touchModeLabel[m]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Double Jump Option */}
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5">
                <span className="flex items-center gap-2 font-medium text-slate-200">
                  <Zap className="h-4 w-4 text-amber-300" />
                  Pulo Duplo
                </span>
                <button
                  type="button"
                  onClick={() => gameState.toggleDoubleJump()}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                    snap.doubleJumpEnabled
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {snap.doubleJumpEnabled ? 'Ativado' : 'Desativado'}
                </button>
              </div>

              {/* Configurable Special Key */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5">
                <span className="flex items-center gap-2 font-medium text-slate-200">
                  <Keyboard className="h-4 w-4 text-orange-300" />
                  Tecla Especial
                </span>
                <div className="flex items-center gap-1 rounded-lg bg-slate-950 p-1">
                  {(['KeyF', 'KeyX', 'KeyC', 'KeyJ'] as SpecialKeyBinding[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => gameState.setSpecialKey(k)}
                      className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                        snap.specialKey === k
                          ? 'bg-orange-400 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {SPECIAL_KEY_LABELS[k]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <PWAInstallButton compact />
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="ml-auto rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400"
              >
                Concluir
              </button>
            </div>
          </div>
        )}

        {/* PAUSE MODAL */}
        {snap.screen === 'PAUSED' && !showSettings && !viewport.isPortraitBlocked && (
          <div className="pointer-events-auto my-auto w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-950/95 p-5 text-center shadow-2xl backdrop-blur-md sm:p-6">
            <h2 className="font-pixel text-xl text-amber-300 sm:text-2xl">
              JOGO PAUSADO
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Fase {snap.stageLabel} · {snap.stageName}
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => gameState.resumeGame()}
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition-colors hover:bg-emerald-400 whitespace-nowrap"
              >
                <Play className="h-4 w-4 fill-current" />
                Continuar
              </button>

              <button
                type="button"
                onClick={() => gameState.restartLevel()}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-800 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" />
                Reiniciar Fase
              </button>

              <button
                type="button"
                onClick={() => setShowSettings(true)}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-800 whitespace-nowrap"
              >
                <Settings className="h-4 w-4" />
                Configurações
              </button>

              <button
                type="button"
                onClick={() => gameState.openWorldMap()}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-amber-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
              >
                <MapIcon className="h-4 w-4" />
                Mapa de Mundos
              </button>

              <button
                type="button"
                onClick={() => gameState.goToTitle()}
                className="min-h-11 rounded-xl border border-slate-800 bg-transparent px-5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-900 whitespace-nowrap"
              >
                Menu Inicial
              </button>
            </div>
          </div>
        )}

        {/* GAME OVER MODAL */}
        {snap.screen === 'GAME_OVER' && (
          <div className="pointer-events-auto my-auto w-full max-w-sm rounded-2xl border border-rose-500/40 bg-slate-950/95 p-6 text-center shadow-2xl backdrop-blur-md">
            <h2 className="font-pixel text-2xl text-rose-400">FIM DE JOGO</h2>
            <p className="mt-1 text-sm text-slate-300">
              Você ficou sem vidas na Fase {snap.stageLabel}.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-left">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  Pontuação
                </div>
                <div className="font-mono-num text-lg font-bold text-white">
                  {snap.score}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  Moedas
                </div>
                <div className="font-mono-num text-lg font-bold text-amber-300">
                  {snap.coins}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => gameState.restartLevel()}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition-colors hover:bg-emerald-400 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" />
                Tentar Novamente
              </button>
              <button
                type="button"
                onClick={() => gameState.openWorldMap()}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-amber-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
              >
                <MapIcon className="h-4 w-4" />
                Mapa de Mundos
              </button>
              <button
                type="button"
                onClick={() => gameState.goToTitle()}
                className="min-h-11 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
              >
                Menu Inicial
              </button>
            </div>
          </div>
        )}

        {/* LEVEL COMPLETE / CAMPAIGN FINALE MODAL */}
        {snap.screen === 'LEVEL_COMPLETE' && (
          <div className="pointer-events-auto my-auto w-full max-w-md rounded-2xl border border-emerald-500/50 bg-slate-950/95 p-6 text-center shadow-2xl backdrop-blur-md">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-400/15 text-amber-300">
              {snap.isCampaignFinale ? (
                <Crown className="h-6 w-6 text-amber-300" />
              ) : (
                <Trophy className="h-6 w-6" />
              )}
            </div>
            <h2 className="font-pixel mt-3 text-xl text-emerald-400 sm:text-2xl">
              {snap.isCampaignFinale
                ? 'CAMPEÃO DE SUPER AVENTURA!'
                : 'FASE CONCLUÍDA!'}
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Fase {snap.stageLabel} · {snap.stageName}
              {snap.isNewRecord ? ' · Novo Recorde!' : ''}
            </p>
            {snap.isCampaignFinale && (
              <p className="mt-1.5 text-xs font-medium text-amber-200">
                Você derrotou o Senhor Umbra e conquistou todos os 8 mundos!
              </p>
            )}
            {snap.usedSecretExit && (
              <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-purple-300">
                <Sparkles className="h-3.5 w-3.5" />
                Saída Secreta Descoberta! (+1500 pts)
              </p>
            )}

            {/* Earned Stars */}
            <div
              className="mt-4 flex items-center justify-center gap-2"
              aria-label={`${snap.earnedStarsThisRun} de 3 estrelas`}
            >
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`h-7 w-7 transition-transform ${
                    s <= snap.earnedStarsThisRun
                      ? 'fill-amber-400 text-amber-400 scale-105'
                      : 'text-slate-700'
                  }`}
                />
              ))}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-left">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  Total
                </div>
                <div className="font-mono-num text-base font-bold text-white">
                  {snap.score}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  Bônus Tempo
                </div>
                <div className="font-mono-num text-base font-bold text-emerald-300">
                  +{snap.timeBonus}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  Moedas
                </div>
                <div className="font-mono-num text-base font-bold text-amber-300">
                  {snap.coins}
                </div>
              </div>
            </div>

            {snap.earnedMedalsThisRun.length > 0 && (
              <div className="mt-3 text-xs font-semibold text-emerald-300">
                Medalhas:{' '}
                {snap.earnedMedalsThisRun
                  .map((m) => MEDAL_LABELS[m] ?? m)
                  .join(' · ')}
              </div>
            )}

            {snap.newlyUnlockedAchievements.length > 0 && (
              <div className="mt-2.5 rounded-xl border border-amber-400/40 bg-amber-950/30 px-3 py-2 text-xs text-amber-200">
                <div className="inline-flex items-center gap-1.5 font-bold">
                  <Award className="h-3.5 w-3.5 text-amber-300" />
                  Nova Conquista!
                </div>
                <div className="mt-0.5 text-amber-100">
                  {snap.newlyUnlockedAchievements
                    .map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.title ?? id)
                    .join(' · ')}
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2.5">
              {snap.hasNextLevel && (
                <button
                  type="button"
                  onClick={() => gameState.nextLevel()}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition-colors hover:bg-emerald-400 whitespace-nowrap"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Próxima Fase
                </button>
              )}
              <button
                type="button"
                onClick={() => gameState.openWorldMap()}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-amber-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
              >
                <MapIcon className="h-4 w-4" />
                Mapa de Mundos
              </button>
              <button
                type="button"
                onClick={() => gameState.restartLevel()}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-800 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" />
                Jogar Novamente
              </button>
              <button
                type="button"
                onClick={() => gameState.goToTitle()}
                className="min-h-11 rounded-xl border border-slate-800 bg-transparent px-5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-900 whitespace-nowrap"
              >
                Menu Inicial
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile / Virtual Touch Controls (Multi-Touch Pointer Events + Safe Area) */}
      {snap.screen === 'PLAYING' && showTouchControls && !viewport.isPortraitBlocked && (
        <div className="gameplay-surface pointer-events-none flex items-end justify-between pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(0.85rem,env(safe-area-inset-bottom))] sm:pl-[max(1.75rem,env(safe-area-inset-left))] sm:pr-[max(1.75rem,env(safe-area-inset-right))] sm:pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {/* Left Side: Movement Left, Right, and Pipe Down */}
          <div className="pointer-events-auto flex items-end gap-2.5 sm:gap-3">
            <button
              type="button"
              aria-label="Mover para esquerda"
              onPointerDown={(e) => handlePointerDown('left', e)}
              onPointerUp={handlePointerRelease}
              onPointerCancel={handlePointerRelease}
              className={`gameplay-surface flex h-15 w-15 items-center justify-center rounded-2xl border-2 backdrop-blur-sm transition-transform sm:h-17 sm:w-17 ${
                activeTouch.left
                  ? 'scale-95 border-sky-300 bg-sky-500/55 text-white'
                  : 'border-white/25 bg-slate-950/50 text-white/90'
              }`}
            >
              <ArrowLeft className="h-7 w-7" />
            </button>

            <button
              type="button"
              aria-label="Descer ou entrar no cano"
              onPointerDown={(e) => handlePointerDown('down', e)}
              onPointerUp={handlePointerRelease}
              onPointerCancel={handlePointerRelease}
              className={`gameplay-surface flex h-12 w-12 items-center justify-center rounded-2xl border-2 backdrop-blur-sm transition-transform sm:h-13 sm:w-13 ${
                activeTouch.down
                  ? 'scale-95 border-emerald-200 bg-emerald-500/75 text-slate-950'
                  : snap.canEnterPipe
                    ? 'border-emerald-400 bg-emerald-600/55 text-white animate-pulse'
                    : 'border-white/20 bg-slate-950/40 text-white/75'
              }`}
            >
              <ArrowDown className="h-5 w-5" />
            </button>

            <button
              type="button"
              aria-label="Mover para direita"
              onPointerDown={(e) => handlePointerDown('right', e)}
              onPointerUp={handlePointerRelease}
              onPointerCancel={handlePointerRelease}
              className={`gameplay-surface flex h-15 w-15 items-center justify-center rounded-2xl border-2 backdrop-blur-sm transition-transform sm:h-17 sm:w-17 ${
                activeTouch.right
                  ? 'scale-95 border-sky-300 bg-sky-500/55 text-white'
                  : 'border-white/25 bg-slate-950/50 text-white/90'
              }`}
            >
              <ArrowRight className="h-7 w-7" />
            </button>
          </div>

          {/* Right Side: Active Special Ability + Run + Jump */}
          <div className="pointer-events-auto flex items-end gap-2.5 sm:gap-3">
            {(() => {
              const hasSpecial =
                snap.playerForm === 'fire' ||
                snap.playerForm === 'ice' ||
                snap.playerForm === 'speed';
              const activeBorder =
                snap.playerForm === 'fire'
                  ? 'border-orange-400/75 bg-orange-500/45 text-orange-100'
                  : snap.playerForm === 'ice'
                    ? 'border-cyan-400/75 bg-cyan-500/45 text-cyan-100'
                    : snap.playerForm === 'speed'
                      ? 'border-lime-400/75 bg-lime-500/45 text-lime-100'
                      : 'border-white/20 bg-slate-950/35 text-white/40';
              return (
                <button
                  type="button"
                  aria-label="Habilidade especial"
                  title={
                    hasSpecial
                      ? `Usar poder: ${FORM_LABELS[snap.playerForm]}`
                      : 'Colete Flor ou Pena para habilidade especial'
                  }
                  onPointerDown={(e) => handlePointerDown('special', e)}
                  onPointerUp={handlePointerRelease}
                  onPointerCancel={handlePointerRelease}
                  className={`gameplay-surface flex h-13 w-13 flex-col items-center justify-center rounded-full border-2 backdrop-blur-sm transition-transform sm:h-14 sm:w-14 ${
                    activeTouch.special
                      ? 'scale-90 border-white bg-white/40 text-slate-950'
                      : activeBorder
                  }`}
                >
                  {snap.playerForm === 'fire' ? (
                    <Flame className="h-5 w-5" />
                  ) : snap.playerForm === 'ice' ? (
                    <Snowflake className="h-5 w-5" />
                  ) : snap.playerForm === 'speed' ? (
                    <Wind className="h-5 w-5" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                </button>
              );
            })()}

            <button
              type="button"
              aria-label="Correr"
              onPointerDown={(e) => handlePointerDown('run', e)}
              onPointerUp={handlePointerRelease}
              onPointerCancel={handlePointerRelease}
              className={`gameplay-surface flex h-14 w-16 items-center justify-center rounded-2xl border-2 text-xs font-bold uppercase tracking-wide backdrop-blur-sm transition-transform sm:h-15 sm:w-20 ${
                activeTouch.run
                  ? 'scale-95 border-amber-300 bg-amber-400/75 text-slate-950'
                  : 'border-amber-400/40 bg-slate-950/50 text-amber-200'
              }`}
            >
              Correr
            </button>

            <button
              type="button"
              aria-label="Pular"
              onPointerDown={(e) => handlePointerDown('jump', e)}
              onPointerUp={handlePointerRelease}
              onPointerCancel={handlePointerRelease}
              className={`gameplay-surface flex h-17 w-17 items-center justify-center rounded-full border-2 backdrop-blur-sm transition-transform sm:h-19 sm:w-19 ${
                activeTouch.jump
                  ? 'scale-95 border-emerald-200 bg-emerald-400/80 text-slate-950'
                  : 'border-emerald-400/55 bg-emerald-600/50 text-white'
              }`}
            >
              <ArrowUp className="h-8 w-8" />
            </button>
          </div>
        </div>
      )}

      {/* Portrait Mode Rotation Prompt during Active Play / Auto-Paused Orientation */}
      {viewport.isPortraitBlocked &&
        (snap.screen === 'PLAYING' || autoPausedByOrientation) && (
          <RotateDeviceOverlay
            onTryLockLandscape={() => void viewport.requestLandscapeAndFullscreen()}
          />
        )}

      {/* PWA Offline & Safe Update Banners */}
      <PWAStatusBanners swState={swState} />
    </div>
  );
};
