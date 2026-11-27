import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Coins,
  Home,
  RotateCcw,
  Store,
} from 'lucide-react';
import { ASSET_PATHS, formatSigned } from '../data/levels';
import { ArcStep, CharacterId, Obstacle } from '../types/game';

interface NumberLineStageProps {
  minRange: number;
  maxRange: number;
  startPos: number;
  playerPos: number;
  targetPos?: number;
  characterId: CharacterId;
  obstacles: Obstacle[];
  bonusCoinPos: number | null;
  collectedCoin: boolean;
  isJumping: boolean;
  isShaking: boolean;
  isHeldByFriend: boolean;
  statusBanner: string | null;
  showSolution: boolean;
  solutionSteps: ArcStep[];
  disabled?: boolean;
  onStep: (delta: number) => void;
  onJumpOver: (direction: 'left' | 'right') => void;
  onSelectTick: (tick: number) => void;
  onResetToStart: () => void;
  onSubmitAnswer?: () => void;
  submitLabel?: string;
}

export const NumberLineStage: React.FC<NumberLineStageProps> = ({
  minRange,
  maxRange,
  startPos,
  playerPos,
  targetPos,
  characterId,
  obstacles,
  bonusCoinPos,
  collectedCoin,
  isJumping,
  isShaking,
  isHeldByFriend,
  statusBanner,
  showSolution,
  solutionSteps,
  disabled = false,
  onStep,
  onJumpOver,
  onSelectTick,
  onResetToStart,
  onSubmitAnswer,
  submitLabel = 'Setor Jawaban',
}) => {
  const ticks: number[] = [];
  for (let i = minRange; i <= maxRange; i++) {
    ticks.push(i);
  }
  const totalTicks = ticks.length;

  const getPercent = (val: number) => {
    if (totalTicks <= 1) return 50;
    const clamped = Math.max(minRange, Math.min(maxRange, val));
    return ((clamped - minRange) / (maxRange - minRange)) * 100;
  };

  const playerPercent = getPercent(playerPos);
  const startPercent = getPercent(startPos);
  const deltaFromStart = playerPos - startPos;
  const charImage =
    characterId === 'budi' ? ASSET_PATHS.budiPortrait : ASSET_PATHS.sariPortrait;
  const charName = characterId === 'budi' ? 'Budi' : 'Sari';

  // Detect adjacent obstacles so jump buttons can highlight helpful direction
  const obstacleRight = obstacles.find((o) => o.position === playerPos + 1);
  const obstacleLeft = obstacles.find((o) => o.position === playerPos - 1);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
      {/* Top Kampung Street Scenic Stage */}
      <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-emerald-50 select-none">
        <img
          src={ASSET_PATHS.kampungBackdrop}
          alt="Jalan kampung menuju Warung Bu Siti"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        {/* Measured scrim for crisp foreground legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/15 to-white/30" />

        {/* Landmarks along the kampung road */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <div className="bg-white/95 backdrop-blur-xs border border-rose-200 rounded-lg px-3 py-1.5 shadow-xs flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-600 shrink-0" />
            <span className="text-xs font-semibold text-slate-800 whitespace-nowrap">
              Pos Ronda ({minRange})
            </span>
          </div>

          <div className="bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg px-3 py-1.5 shadow-xs flex items-center gap-1.5">
            <Home className="w-3.5 h-3.5 text-slate-700" />
            <span className="text-xs font-semibold text-slate-800 whitespace-nowrap">
              Rumah Emak (0)
            </span>
          </div>

          <div className="bg-white/95 backdrop-blur-xs border border-emerald-200 rounded-lg px-3 py-1.5 shadow-xs flex items-center gap-2">
            <Store className="w-3.5 h-3.5 text-emerald-700" />
            <span className="text-xs font-semibold text-slate-800 whitespace-nowrap">
              Warung (+{maxRange})
            </span>
          </div>
        </div>

        {/* Live obstacle or movement event banner */}
        {statusBanner && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-20 bg-amber-50 border border-amber-300 text-amber-950 px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold shadow-sm whitespace-nowrap">
            {statusBanner}
          </div>
        )}

        {/* SVG Arcs Layer (Live displacement or Solution Steps) */}
        <svg
          className="absolute inset-x-4 sm:inset-x-8 bottom-10 h-28 w-[calc(100%-2rem)] sm:w-[calc(100%-4rem)] pointer-events-none overflow-visible"
          viewBox="0 0 1000 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <marker
              id="arrow-pos"
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="4"
              orient="auto"
            >
              <path d="M0,0 L8,4 L0,8 Z" fill="#10B981" />
            </marker>
            <marker
              id="arrow-neg"
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="4"
              orient="auto"
            >
              <path d="M0,0 L8,4 L0,8 Z" fill="#F43F5E" />
            </marker>
            <marker
              id="arrow-sol"
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="4"
              orient="auto"
            >
              <path d="M0,0 L8,4 L0,8 Z" fill="#F59E0B" />
            </marker>
          </defs>

          {/* Live displacement arc from startPos to playerPos */}
          {!showSolution && deltaFromStart !== 0 && (
            <g>
              {(() => {
                const x1 = (startPercent / 100) * 1000;
                const x2 = (playerPercent / 100) * 1000;
                const midX = (x1 + x2) / 2;
                const dist = Math.abs(x2 - x1);
                const archHeight = Math.min(82, Math.max(26, dist * 0.25));
                const isPos = deltaFromStart > 0;
                return (
                  <path
                    d={`M ${x1} 108 Q ${midX} ${108 - archHeight * 2} ${x2} 108`}
                    fill="none"
                    stroke={isPos ? '#10B981' : '#F43F5E'}
                    strokeWidth="4"
                    strokeDasharray="8 5"
                    markerEnd={isPos ? 'url(#arrow-pos)' : 'url(#arrow-neg)'}
                  />
                );
              })()}
            </g>
          )}

          {/* Solution arcs after checking answer */}
          {showSolution &&
            solutionSteps.map((step, idx) => {
              const x1 = (getPercent(step.from) / 100) * 1000;
              const x2 = (getPercent(step.to) / 100) * 1000;
              if (Math.abs(x2 - x1) < 1) return null;
              const midX = (x1 + x2) / 2;
              const archHeight = Math.min(86, Math.max(30, Math.abs(x2 - x1) * 0.28 + idx * 14));
              return (
                <path
                  key={`${step.from}-${step.to}-${idx}`}
                  d={`M ${x1} 108 Q ${midX} ${108 - archHeight * 2} ${x2} 108`}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="4.5"
                  markerEnd="url(#arrow-sol)"
                />
              );
            })}
        </svg>

        {/* Street Entities Track (Start Marker, Obstacles, Coin, Player Sprite) */}
        <div className="absolute inset-x-4 sm:inset-x-8 bottom-3 h-28 pointer-events-none">
          {/* Start position flag */}
          <div
            className="absolute bottom-1 -translate-x-1/2 flex flex-col items-center transition-all duration-200"
            style={{ left: `${startPercent}%` }}
          >
            <span className="text-[11px] font-mono font-semibold text-white bg-slate-800/85 px-1.5 py-0.5 rounded">
              Awal: {startPos}
            </span>
            <div className="w-0.5 h-3 bg-white/80" />
          </div>

          {/* Target marker when feedback is shown */}
          {showSolution && typeof targetPos === 'number' && (
            <div
              className="absolute bottom-1 -translate-x-1/2 flex flex-col items-center z-10"
              style={{ left: `${getPercent(targetPos)}%` }}
            >
              <span className="text-[11px] font-mono font-bold text-amber-950 bg-amber-300 border border-amber-500 px-2 py-0.5 rounded shadow-xs">
                Target: {formatSigned(targetPos)}
              </span>
              <div className="w-0.5 h-3 bg-amber-400" />
            </div>
          )}

          {/* Bonus Coin */}
          {bonusCoinPos !== null && !collectedCoin && (
            <div
              className="absolute bottom-7 -translate-x-1/2 flex flex-col items-center z-10"
              style={{ left: `${getPercent(bonusCoinPos)}%` }}
            >
              <div className="w-8 h-8 rounded-full bg-amber-400 border-2 border-amber-700 flex items-center justify-center shadow-sm">
                <Coins className="w-4 h-4 text-amber-950" />
              </div>
              <span className="mt-0.5 text-[10px] font-mono font-bold text-amber-200 bg-slate-900/75 px-1 rounded">
                +25
              </span>
            </div>
          )}

          {/* Obstacles (Anjing Galak / Teman Main) */}
          {obstacles.map((obs) => (
            <div
              key={obs.id}
              className="absolute bottom-6 -translate-x-1/2 flex flex-col items-center z-10"
              style={{ left: `${getPercent(obs.position)}%` }}
            >
              {obs.type === 'dog' ? (
                <div className="flex flex-col items-center">
                  <div className="w-9 h-9 rounded-xl bg-rose-100 border-2 border-rose-600 flex items-center justify-center shadow-sm">
                    {/* Crisp SVG Dog Icon */}
                    <svg viewBox="0 0 24 24" className="w-5 h-5 text-rose-800" fill="currentColor" aria-label="Anjing Galak">
                      <path d="M18 4l-2 3h-3l-1-2-2 2H6L4 5v5l2 2v7h3v-4h6v4h3v-7l2-2V4h-2zm-8.5 7a1 1 0 110-2 1 1 0 010 2zm5 0a1 1 0 110-2 1 1 0 010 2z" />
                    </svg>
                  </div>
                  <span className="mt-0.5 text-[10px] font-mono font-bold text-white bg-rose-700/90 px-1.5 py-0.2 rounded whitespace-nowrap">
                    Anjing ({obs.effectSteps})
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="w-9 h-9 rounded-xl bg-sky-100 border-2 border-sky-600 flex items-center justify-center shadow-sm">
                    <svg viewBox="0 0 24 24" className="w-5 h-5 text-sky-800" fill="currentColor" aria-label="Teman Main">
                      <path d="M12 12a4 4 0 100-8 4 4 0 000 8zm0 2c-3.33 0-6 1.67-6 3.75V20h12v-2.25C18 15.67 15.33 14 12 14z" />
                    </svg>
                  </div>
                  <span className="mt-0.5 text-[10px] font-mono font-bold text-white bg-sky-700/90 px-1.5 py-0.2 rounded whitespace-nowrap">
                    Teman
                  </span>
                </div>
              )}
            </div>
          ))}

          {/* Player Character Sprite */}
          <div
            className={`absolute bottom-5 -translate-x-1/2 z-20 transition-all duration-200 ease-out flex flex-col items-center ${
              isShaking ? 'animate-shake' : ''
            }`}
            style={{ left: `${playerPercent}%` }}
          >
            <div className={isJumping ? 'animate-hop' : ''}>
              <div className="mb-1 px-2 py-0.5 rounded-md bg-slate-900 text-white text-xs font-mono font-bold tabular-nums shadow-sm whitespace-nowrap">
                {charName}: {formatSigned(playerPos)}
              </div>
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-3 border-white shadow-md overflow-hidden bg-amber-100 mx-auto">
                <img
                  src={charImage}
                  alt={charName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Garis Bilangan Track */}
      <div className="px-4 sm:px-8 pt-5 pb-4 bg-slate-50 border-t border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-slate-600">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-rose-700">← Arah Negatif (−)</span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="font-semibold text-slate-800">0 = Rumah</span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="font-semibold text-emerald-700">Arah Positif (+) →</span>
          </div>
          <div className="font-mono tabular-nums text-slate-700">
            Perpindahan dari {startPos}:{' '}
            <span
              className={`font-bold ${
                deltaFromStart > 0
                  ? 'text-emerald-700'
                  : deltaFromStart < 0
                  ? 'text-rose-700'
                  : 'text-slate-800'
              }`}
            >
              {formatSigned(deltaFromStart)} langkah
            </span>
          </div>
        </div>

        {/* Clickable Number Line Ruler */}
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[640px] relative pt-2 pb-1">
            {/* Horizontal Axis Line */}
            <div className="absolute left-2 right-2 top-[19px] h-0.5 bg-slate-300" />
            <div className="grid" style={{ gridTemplateColumns: `repeat(${totalTicks}, minmax(0, 1fr))` }}>
              {ticks.map((tick) => {
                const isPlayer = tick === playerPos;
                const isZero = tick === 0;
                const isStart = tick === startPos;
                const isTarget = showSolution && tick === targetPos;
                const hasObstacle = obstacles.some((o) => o.position === tick);

                return (
                  <button
                    key={tick}
                    type="button"
                    disabled={disabled || isHeldByFriend}
                    onClick={() => onSelectTick(tick)}
                    aria-label={`Pilih titik ${tick}`}
                    className="group relative flex flex-col items-center py-1 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded"
                  >
                    {/* Tick Mark */}
                    <span
                      className={`relative z-10 w-3 h-3 rounded-full border-2 transition-transform ${
                        isPlayer
                          ? 'bg-teal-600 border-white ring-2 ring-teal-600 scale-125'
                          : isTarget
                          ? 'bg-amber-400 border-amber-700 scale-125'
                          : isZero
                          ? 'bg-slate-800 border-white'
                          : isStart
                          ? 'bg-slate-500 border-white'
                          : hasObstacle
                          ? 'bg-rose-500 border-white'
                          : 'bg-white border-slate-400 group-hover:border-teal-600 group-hover:scale-110'
                      }`}
                    />
                    {/* Integer Number Label */}
                    <span
                      className={`mt-1.5 font-mono tabular-nums text-[11px] sm:text-xs leading-none px-1 py-0.5 rounded ${
                        isPlayer
                          ? 'bg-teal-700 text-white font-bold'
                          : isZero
                          ? 'font-bold text-slate-900 underline decoration-2 decoration-slate-400'
                          : tick < 0
                          ? 'text-rose-700 font-medium'
                          : 'text-emerald-700 font-medium'
                      }`}
                    >
                      {tick < 0 ? `−${Math.abs(tick)}` : tick}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tactile Game Controls */}
        <div className="mt-3 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={disabled || isHeldByFriend || playerPos <= minRange}
              onClick={() => onStep(-1)}
              className="min-h-[44px] px-4 py-2 bg-white border border-slate-300 text-rose-700 font-semibold text-sm rounded-xl hover:bg-rose-50 hover:border-rose-300 disabled:opacity-40 disabled:pointer-events-none transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Kiri (−1)
            </button>

            <button
              type="button"
              disabled={disabled || isHeldByFriend || playerPos >= maxRange}
              onClick={() => onStep(1)}
              className="min-h-[44px] px-4 py-2 bg-white border border-slate-300 text-emerald-700 font-semibold text-sm rounded-xl hover:bg-emerald-50 hover:border-emerald-300 disabled:opacity-40 disabled:pointer-events-none transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              Kanan (+1)
              <ArrowRight className="w-4 h-4" />
            </button>

            {(obstacles.length > 0 || obstacleLeft || obstacleRight) && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={disabled || isHeldByFriend || playerPos - 2 < minRange}
                  onClick={() => onJumpOver('left')}
                  className={`min-h-[44px] px-3.5 py-2 border font-semibold text-sm rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-40 disabled:pointer-events-none ${
                    obstacleLeft
                      ? 'bg-amber-100 border-amber-400 text-amber-950 hover:bg-amber-200'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <ArrowUp className="w-4 h-4" />
                  Lompat Kiri (−2)
                </button>
                <button
                  type="button"
                  disabled={disabled || isHeldByFriend || playerPos + 2 > maxRange}
                  onClick={() => onJumpOver('right')}
                  className={`min-h-[44px] px-3.5 py-2 border font-semibold text-sm rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-40 disabled:pointer-events-none ${
                    obstacleRight
                      ? 'bg-amber-100 border-amber-400 text-amber-950 hover:bg-amber-200'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <ArrowUp className="w-4 h-4" />
                  Lompat Kanan (+2)
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={disabled || isHeldByFriend || playerPos === startPos}
              onClick={onResetToStart}
              className="min-h-[44px] px-3.5 py-2 bg-white border border-slate-200 text-slate-600 font-medium text-sm rounded-xl hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              Ulang Posisi
            </button>
          </div>

          {onSubmitAnswer && (
            <button
              type="button"
              disabled={disabled || isHeldByFriend}
              onClick={onSubmitAnswer}
              className="min-h-[44px] px-6 py-2.5 bg-teal-700 text-white font-semibold text-sm rounded-xl hover:bg-teal-800 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center gap-2 whitespace-nowrap shrink-0 shadow-xs"
            >
              <Check className="w-4 h-4" />
              {submitLabel} ({formatSigned(playerPos)})
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
