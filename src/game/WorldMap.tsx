import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Compass,
  Crown,
  Lock,
  Play,
  Skull,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { ViewportState } from '../pwa/useViewportManager';
import { audioManager } from './AudioManager';
import {
  ACHIEVEMENTS,
  getStageMeta,
  getStagesByWorld,
  getWorldMeta,
  isWorldUnlocked,
  TOTAL_STAGES,
  TOTAL_WORLDS,
  WORLDS,
} from './CampaignData';
import { GameSnapshot, gameState } from './GameState';

interface WorldMapProps {
  snap: GameSnapshot;
  viewport: ViewportState;
}

const MEDAL_LABELS: Record<string, string> = {
  no_damage: 'Sem Dano',
  speedrun: 'Veloz',
  secret_finder: 'Segredo',
  boss_slayer: 'Chefão',
};

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const WorldMap: React.FC<WorldMapProps> = ({ snap, viewport }) => {
  const initialWorld = useMemo(() => {
    const meta = getStageMeta(snap.saved.lastStageIndex);
    return meta.worldNumber;
  }, [snap.saved.lastStageIndex]);

  const [selectedWorld, setSelectedWorld] = useState<number>(initialWorld);
  const [focusedStageOffset, setFocusedStageOffset] = useState<number>(0);
  const [showAchievements, setShowAchievements] = useState<boolean>(false);

  const worldMeta = useMemo(() => getWorldMeta(selectedWorld), [selectedWorld]);
  const worldStages = useMemo(() => getStagesByWorld(selectedWorld), [selectedWorld]);
  const worldUnlocked = isWorldUnlocked(
    selectedWorld,
    snap.saved.unlockedLevel,
    snap.saved.unlockedWorlds
  );

  const totalStars = useMemo(
    () => Object.values(snap.saved.stageStars).reduce((acc, s) => acc + s, 0),
    [snap.saved.stageStars]
  );

  const handleLaunchStage = (stageIndex: number) => {
    audioManager.unlock();
    void viewport.requestLandscapeAndFullscreen();
    gameState.startGame(stageIndex, false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (snap.screen !== 'WORLD_MAP') return;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (showAchievements) {
          setShowAchievements(false);
        } else {
          gameState.setScreen('TITLE_MENU');
        }
        return;
      }
      if (showAchievements) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setFocusedStageOffset((prev) => Math.min(3, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setFocusedStageOffset((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedWorld((prev) => Math.min(TOTAL_WORLDS, prev + 1));
        setFocusedStageOffset(0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedWorld((prev) => Math.max(1, prev - 1));
        setFocusedStageOffset(0);
      } else if (e.key === 'Enter') {
        const targetStage = worldStages[focusedStageOffset];
        if (targetStage && targetStage.index <= snap.saved.unlockedLevel) {
          e.preventDefault();
          handleLaunchStage(targetStage.index);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="campaign-map-title"
      className="pointer-events-auto my-auto flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-700/90 bg-slate-950/96 shadow-2xl backdrop-blur-md"
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => gameState.setScreen('TITLE_MENU')}
            aria-label="Voltar ao menu inicial"
            className="flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </button>
          <div>
            <h2
              id="campaign-map-title"
              className="font-pixel text-base text-amber-300 sm:text-xl"
            >
              MAPA DA CAMPANHA
            </h2>
            <p className="text-[11px] text-slate-400 sm:text-xs">
              8 Mundos · 32 Fases · Chefões &amp; Segredos
            </p>
          </div>
        </div>

        {/* Campaign Metrics (clean unboxed typographic hierarchy) */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <strong className="font-mono-num text-amber-300">{totalStars}</strong>
            <span className="text-slate-500">/{TOTAL_STAGES * 3}</span>
          </span>
          <span aria-hidden="true" className="text-slate-700">
            ·
          </span>
          <span>
            Fases:{' '}
            <strong className="font-mono-num text-emerald-300">
              {snap.saved.completedLevels.length}/{TOTAL_STAGES}
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-700">
            ·
          </span>
          <span>
            Segredos:{' '}
            <strong className="font-mono-num text-purple-300">
              {snap.saved.secretPathsFound.length}/8
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-700">
            ·
          </span>
          <span>
            Chefões:{' '}
            <strong className="font-mono-num text-rose-300">
              {snap.saved.bossesDefeated.length}/8
            </strong>
          </span>

          <button
            type="button"
            onClick={() => setShowAchievements((v) => !v)}
            className={`ml-1 flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
              showAchievements
                ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                : 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Award className="h-4 w-4 text-amber-300" />
            Conquistas ({snap.saved.achievements.length}/{ACHIEVEMENTS.length})
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        {showAchievements ? (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-pixel text-sm text-amber-300">
                CONQUISTAS DA CAMPANHA
              </h3>
              <button
                type="button"
                onClick={() => setShowAchievements(false)}
                className="min-h-11 rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 whitespace-nowrap"
              >
                Voltar ao Mapa
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {ACHIEVEMENTS.map((ach) => {
                const earned = snap.saved.achievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 ${
                      earned
                        ? 'border-amber-400/50 bg-amber-950/25'
                        : 'border-slate-800 bg-slate-900/55 opacity-65'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        earned
                          ? 'bg-amber-400/20 text-amber-300'
                          : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {earned ? <Trophy className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{ach.title}</div>
                      <p className="mt-0.5 text-xs text-slate-400">{ach.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4 lg:flex-row">
            {/* World Selector Rail */}
            <nav
              aria-label="Mundos da campanha"
              className="flex gap-2 overflow-x-auto pb-1 lg:w-64 lg:shrink-0 lg:flex-col lg:overflow-x-visible lg:pb-0"
            >
              {WORLDS.map((w) => {
                const wUnlocked = isWorldUnlocked(
                  w.worldNumber,
                  snap.saved.unlockedLevel,
                  snap.saved.unlockedWorlds
                );
                const wStages = getStagesByWorld(w.worldNumber);
                const wCompleted = wStages.filter((s) =>
                  snap.saved.completedLevels.includes(s.index)
                ).length;
                const wStars = wStages.reduce(
                  (acc, s) => acc + (snap.saved.stageStars[s.index] ?? 0),
                  0
                );
                const isSelected = w.worldNumber === selectedWorld;

                return (
                  <button
                    key={w.worldNumber}
                    type="button"
                    onClick={() => {
                      setSelectedWorld(w.worldNumber);
                      setFocusedStageOffset(0);
                    }}
                    className={`flex min-h-12 min-w-[180px] shrink-0 items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-all lg:min-w-0 ${
                      isSelected
                        ? 'border-sky-400 bg-slate-800/95 shadow-lg'
                        : wUnlocked
                          ? 'border-slate-800 bg-slate-900/75 hover:border-slate-600 hover:bg-slate-800/70'
                          : 'border-slate-800/70 bg-slate-950/60 opacity-65'
                    }`}
                  >
                    <div className="min-w-0">
                      <div
                        className="font-pixel text-[10px] tracking-wide"
                        style={{ color: wUnlocked ? w.accentHex : '#64748b' }}
                      >
                        MUNDO {w.worldNumber}
                      </div>
                      <div className="truncate text-xs font-bold text-white sm:text-sm">
                        {w.name}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end text-[11px]">
                      {wUnlocked ? (
                        <>
                          <span className="font-mono-num font-bold text-amber-300">
                            ★ {wStars}/12
                          </span>
                          <span className="font-mono-num text-slate-400">
                            {wCompleted}/4
                          </span>
                        </>
                      ) : (
                        <Lock className="h-4 w-4 text-slate-500" />
                      )}
                    </div>
                  </button>
                );
              })}
            </nav>

            {/* Selected World Board */}
            <div
              className={`flex-1 rounded-2xl border bg-gradient-to-br p-4 sm:p-5 ${worldMeta.cardBgClass}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Compass className="h-4 w-4" style={{ color: worldMeta.accentHex }} />
                    <span
                      className="font-pixel text-xs"
                      style={{ color: worldMeta.accentHex }}
                    >
                      MUNDO {worldMeta.worldNumber}
                    </span>
                    {snap.saved.campaignCompleted && worldMeta.worldNumber === 8 && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
                        <Crown className="h-3.5 w-3.5" /> Conquistado
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 text-lg font-extrabold text-white sm:text-xl">
                    {worldMeta.name}
                  </h3>
                  <p className="text-xs text-slate-300">{worldMeta.subtitle}</p>
                </div>

                <div className="text-right text-xs">
                  <div className="flex items-center justify-end gap-1.5 font-semibold text-rose-200">
                    <Skull className="h-3.5 w-3.5 text-rose-400" />
                    <span>Chefão: {worldMeta.bossName}</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {snap.saved.bossesDefeated.includes(worldMeta.bossKey)
                      ? 'Chefão derrotado'
                      : worldUnlocked
                        ? 'Aguardando desafio'
                        : worldMeta.unlockRequirementText}
                  </div>
                </div>
              </div>

              {!worldUnlocked && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-950/75 px-3.5 py-2.5 text-xs text-slate-300">
                  <Lock className="h-4 w-4 shrink-0 text-amber-400" />
                  <span>
                    Mundo bloqueado. Requisito: <strong>{worldMeta.unlockRequirementText}</strong>.
                  </span>
                </div>
              )}

              {/* Connected 4-Stage Path */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {worldStages.map((stage, idx) => {
                  const stageUnlocked = stage.index <= snap.saved.unlockedLevel;
                  const completed = snap.saved.completedLevels.includes(stage.index);
                  const stars = snap.saved.stageStars[stage.index] ?? 0;
                  const bestScore = snap.saved.stageBestScores[stage.index];
                  const bestTime = snap.saved.stageBestTimes[stage.index];
                  const secretFound = snap.saved.secretPathsFound.includes(stage.index);
                  const medals = snap.saved.stageMedals[stage.index] ?? [];
                  const isFocused = idx === focusedStageOffset;

                  return (
                    <button
                      key={stage.index}
                      type="button"
                      disabled={!stageUnlocked}
                      onFocus={() => setFocusedStageOffset(idx)}
                      onClick={() => handleLaunchStage(stage.index)}
                      className={`group relative flex min-h-[104px] flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${
                        stageUnlocked
                          ? isFocused
                            ? 'border-amber-300 bg-slate-900/95 ring-2 ring-amber-300/35 hover:bg-slate-800/95'
                            : 'border-white/15 bg-slate-900/85 hover:border-emerald-400 hover:bg-slate-800/95'
                          : 'cursor-not-allowed border-slate-800/80 bg-slate-950/55 opacity-60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-pixel text-xs text-sky-300">
                              {stage.stageLabel}
                            </span>
                            {stage.isBossStage && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-300">
                                <Skull className="h-3 w-3" /> Chefão
                              </span>
                            )}
                            {stage.hasSecretGoal && (
                              <span
                                className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                                  secretFound ? 'text-purple-300' : 'text-slate-400'
                                }`}
                              >
                                <Sparkles className="h-3 w-3" />
                                {secretFound ? 'Segredo ✓' : 'Segredo'}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 text-sm font-bold text-white">
                            {stage.stageName}
                          </div>
                        </div>

                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-950/70">
                          {stageUnlocked ? (
                            completed ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                            ) : (
                              <Play className="h-4 w-4 text-sky-300 transition-transform group-hover:translate-x-0.5" />
                            )
                          ) : (
                            <Lock className="h-4 w-4 text-slate-500" />
                          )}
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                        <div className="flex items-center gap-0.5" aria-label={`${stars} de 3 estrelas`}>
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`h-3.5 w-3.5 ${
                                s <= stars
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-700'
                              }`}
                            />
                          ))}
                        </div>

                        {bestScore !== undefined ? (
                          <div className="font-mono-num text-slate-300">
                            {bestScore} pts
                            {bestTime !== undefined ? ` · ${formatTime(bestTime)}` : ''}
                          </div>
                        ) : (
                          <span>
                            {stageUnlocked ? 'Pronta para jogar' : 'Bloqueada'}
                          </span>
                        )}
                      </div>

                      {medals.length > 0 && (
                        <div className="mt-1.5 truncate text-[10px] font-semibold text-emerald-300/90">
                          Medalhas: {medals.map((m) => MEDAL_LABELS[m] ?? m).join(' · ')}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <span>
                  Dica: use as setas para navegar no mapa e Enter para iniciar a fase selecionada.
                </span>
                {snap.saved.secretPathsFound.length > 0 && (
                  <span className="text-purple-300">
                    {snap.saved.secretPathsFound.length} rota(s) secreta(s) descoberta(s)
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
